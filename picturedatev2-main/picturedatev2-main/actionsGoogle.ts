"use server";
import { revalidatePath } from "next/cache";
import {
  disconnectGooglePhotos,
  getGooglePhotosToken,
  setProgress,
  updateGooglePhotosIndex,
  updateGooglePhotosTokens,
} from "./appwrite";
import { randomInt } from "./utils";

async function generateNewGooglePhotosAccessToken(refresh: string) {
  const res = await fetch(
    `https://oauth2.googleapis.com/token?client_id=${process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}&client_secret=${process.env.GOOGLE_CLIENT_SECRET}&grant_type=refresh_token&refresh_token=${refresh}`,
    {
      method: "POST",
    }
  );
  if (res.status !== 200) {
    await disconnectGooglePhotos();
    return null;
  }
  const json = await res.json();
  await updateGooglePhotosTokens(refresh, json.access_token);
  return json.access_token as string;
}

function monthsDifference(month: number, year: number) {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1; // Months are zero-based in JS Date, so add 1

  const yearsDifference = currentYear - year;
  const monthsDifference = currentMonth - month;
  const totalMonthsDifference = yearsDifference * 12 + monthsDifference;

  return totalMonthsDifference;
}

export async function indexLibraryAndRefreshAction() {
  const tokens = await getGooglePhotosToken();
  if (!tokens) return false;
  if (tokens.index && tokens.index !== "error") {
    console.log("ALREADY INDEXED");
    return false;
  }
  if (tokens.index === "error") {
    console.log("RETRYING INDEXING");
    await updateGooglePhotosIndex(null);
    revalidatePath("/dashboard/settings");
  }
  indexLibrary();
  return true;
}

export async function indexLibrary() {
  try {
    console.log("INDEXING LIBRARY");
    setProgress(0);
    const tokens = await getGooglePhotosToken();
    if (!tokens) {
      console.log("NO TOKENS");
    }
    if (!tokens)
      return {
        success: false,
        message:
          "Google Photos is not connected! Please connect it in the settings page.",
      };
    if (tokens.index && tokens.index !== "error") {
      console.log("ALREADY INDEXED");
      return {
        success: false,
        message: "Library is already indexed!",
      };
    }
    if (tokens.index === "error") {
      console.log("RETRYING INDEXING");
    }
    let r = 0;
    console.log("GENERATING TOKEN");
    const token = await generateNewGooglePhotosAccessToken(tokens.refresh);
    r++;
    if (!token)
      return {
        success: false,
        message:
          "Failed to access Google Photos. Please reconnect it in the settings page.",
      };
    console.log("FETCHING FIRST RES");
    const currentDate = new Date();
    r++;
    const firstRes = await fetch(
      "https://photoslibrary.googleapis.com/v1/mediaItems:search",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          pageSize: 1,
          orderBy: "MediaMetadata.creation_time",
          filters: {
            dateFilter: {
              ranges: [
                {
                  startDate: {
                    year: 1,
                    month: 4,
                    day: 1,
                  },
                  endDate: {
                    year: currentDate.getFullYear(),
                    month: currentDate.getMonth() + 1,
                    day: currentDate.getDate(),
                  },
                },
              ],
            },
          },
        }),
      }
    );

    const earliestDate = new Date(
      (await firstRes.json()).mediaItems[0].mediaMetadata.creationTime
    );

    let totalMonths = monthsDifference(
      earliestDate.getMonth() + 1,
      earliestDate.getFullYear()
    );

    let index: { [year: number]: number[] } = {};

    for (
      let year = earliestDate.getFullYear();
      year <= currentDate.getFullYear();
      year++
    ) {
      console.log("START INDEX YEAR " + year);
      index[year] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (let month = 1; month <= 12; month++) {
        console.log(`INDEXING ${year}-${month}`);
        if (
          year == currentDate.getFullYear() &&
          month == currentDate.getMonth() + 1
        ) {
          // TODO: DONE INDEXING, REACHED CURRENT MONTH. NOT PROCESSING CURRENT MONTH DUE TO DIFFERENT LENGTH;
          console.log("DONE INDEXING; REACHED CURRENT MONTH. REQUESTS=" + r);
          console.log(index);
          setProgress(100);
          for (let i = 0; i < 10; i++) {
            let success = await updateGooglePhotosIndex(index);
            console.log("put index success: " + success);
            if (!success) continue;
            return {
              success: success,
              message: "Indexing complete!",
            };
          }
          return {
            success: false,
            message: "Indexing complete, can't enter DB.",
          };
        }
        const res = await fetch(
          "https://photoslibrary.googleapis.com/v1/mediaItems:search",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              pageSize: 100,
              orderBy: "MediaMetadata.creation_time",
              filters: {
                dateFilter: {
                  ranges: [
                    {
                      startDate: {
                        year: year,
                        month: month,
                        day: 1,
                      },
                      endDate: {
                        year: currentDate.getFullYear(),
                        month: currentDate.getMonth() + 1,
                        day: currentDate.getDate(),
                      },
                    },
                  ],
                },
              },
            }),
          }
        );
        r++;
        const resJson = await res.json();
        if (!resJson.mediaItems) {
          // TODO: DONE INDEXING, NO MORE MEDIA ITEMS;
          console.log("DONE INDEXING; NO MORE MEDIA ITEMS. REQUESTS=" + r);
          console.log(index);
          setProgress(100);
          for (let i = 0; i < 10; i++) {
            let success = await updateGooglePhotosIndex(index);
            console.log("put index success: " + success);
            if (!success) continue;
            return {
              success: success,
              message: "Indexing complete!",
            };
          }
          return {
            success: false,
            message: "Indexing complete, can't enter DB.",
          };
        }
        let months: { [month: number]: number } = {};
        let skipToYear = -1;
        for (const item of resJson.mediaItems) {
          if (!item.mimeType.startsWith("image")) continue;
          const date = new Date(item.mediaMetadata.creationTime);
          if (date.getFullYear() != year) {
            if (Object.keys(months).length == 0) {
              month = date.getMonth() + 1;
              console.log(
                "SKIP TO YEAR " + date.getFullYear() + ", MONTH " + month
              );
              year = date.getFullYear();
              index[year] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
            } else {
              console.log("want to skip to " + date.toLocaleDateString());
              skipToYear = date.getFullYear();
              break;
            }
          }
          if (!months[date.getMonth()]) months[date.getMonth()] = 1;
          else months[date.getMonth()]++;
        }

        //   if (Object.keys(months).length == 0) {
        //     year = skipToYear - 1;
        //     break;
        //   }

        //   let sortedMonths = Object.keys(months)
        //     .sort((a, b) => months[Number(b)] - months[Number(a)])
        //     .map(Number);

        console.log(
          "progress " +
            Math.floor((monthsDifference(month, year) / totalMonths) * 100)
        );
        setProgress(
          Math.floor(
            ((totalMonths - monthsDifference(month, year)) / totalMonths) * 100
          )
        );

        let sortedMonths = Object.keys(months).map(Number);

        if (sortedMonths[0] + 1 != month) {
          console.log("SKIPPING TO MONTH " + (sortedMonths[0] + 1));
        }
        console.log("MOTNHS = " + Object.keys(months));
        console.log("SORTED MONTHS = " + sortedMonths);
        month = sortedMonths[0] + 1;
        if (sortedMonths.length == 1 && skipToYear == -1) {
          let weight;
          let days = new Date(
            resJson.mediaItems[
              resJson.mediaItems.length - 1
            ].mediaMetadata.creationTime
          ).getDate();
          // additional check required, fetch other half of month to see big differences in image counts
          console.log(
            "VERIFYING " + year + "-" + month + " DUE TO LARGE IMAGE COUNT"
          );
          const verifyRes = await fetch(
            "https://photoslibrary.googleapis.com/v1/mediaItems:search",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                pageSize: 100,
                orderBy: "MediaMetadata.creation_time",
                filters: {
                  dateFilter: {
                    ranges: [
                      {
                        startDate: {
                          year: year,
                          month: month,
                          day: 20,
                        },
                        endDate: {
                          year: year,
                          month: month,
                          day: 31,
                        },
                      },
                    ],
                  },
                },
              }),
            }
          );
          r++;
          const verifyJson = await verifyRes.json();
          if (!verifyJson.mediaItems) {
            // TODO: in the algorithm that selects random images, make sure that if no images are found, then search from the start of the month.
            days *= 1.5;
            weight = Math.floor(months[month - 1] * (31 / days));
          } else {
            let verifyDays = Math.max(
              new Date(
                verifyJson.mediaItems[
                  verifyJson.mediaItems.length - 1
                ].mediaMetadata.creationTime
              ).getDate() - 20,
              1
            );
            weight = Math.floor(
              months[month - 1] * ((20 / days + 11 / verifyDays) / 2)
            );
          }
          index[year][month - 1] = weight;
        } else {
          index[year][month - 1] = months[month - 1];
          if (sortedMonths.length >= 3) {
            // Skip
            for (let i = 1; i < sortedMonths.length - 1; i++) {
              index[year][sortedMonths[i]] = months[sortedMonths[i]];
            }
            console.log(
              "FINALLY SKIPPING TO MONTH " +
                (sortedMonths[sortedMonths.length - 2] + 2)
            );
            month = sortedMonths[sortedMonths.length - 2] + 1; // Skip
          }
        }

        if (skipToYear != -1) {
          console.log("FINALLY SKIP TO YEAR " + skipToYear);
          year = skipToYear - 1;
          break;
        }
        //   if (sortedMonths[0] == month - 1) {
        //     if (sortedMonths.length == 1) {
        //       // same original month. only images from this month were found, can estimate weight.
        //       await indexMonth(year, month, token, resJson, months, index);
        //     } else {
        //       index[year][month - 1] = months[month - 1];
        //       if (sortedMonths.length >= 3) {
        //         // Skip
        //         for (let i = 1; i < sortedMonths.length - 1; i++) {
        //           index[year][sortedMonths[i]] = months[sortedMonths[i]];
        //         }
        //         month = sortedMonths[sortedMonths.length - 2]; // Skip
        //       }
        //     }
        //   } else {
        //     if (sortedMonths.length == 1) {
        //       await indexMonth(year, month, token, resJson, months, index);
        //     } else {
        //     }
        //   }
      }
    }
    return {
      success: false,
      message:
        "Loop finished without exiting (internal error). Please try again later.",
    };
  } catch (e) {
    updateGooglePhotosIndex("error");
    return {
      success: false,
      message: "Internal error. Please try again later.",
    };
  }
}

export async function getAlbums() {
  const tokens = await getGooglePhotosToken();
  if (!tokens)
    return {
      success: false,
      message:
        "Google Photos is not connected! Please connect it in the settings page.",
    };
  let token = await generateNewGooglePhotosAccessToken(tokens.refresh);

  if (token == null) {
    return {
      success: false,
      message:
        "Failed to access Google Photos. Please reconnect it in the settings page.",
    };
  }
  let nextToken = null;
  let albums: any[] = [];
  do {
    const res = await fetch(
      nextToken
        ? "https://photoslibrary.googleapis.com/v1/albums?pageSize=50&pageToken=" +
            nextToken
        : "https://photoslibrary.googleapis.com/v1/albums?pageSize=50",
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
      }
    );

    const json: any = await res.json();
    nextToken = json.nextPageToken;
    albums = albums.concat(json.albums);
  } while (nextToken);

  return {
    success: true,
    albums: albums,
  };
}

export async function replacePhoto() {
  const tokens = await getGooglePhotosToken();
  if (!tokens)
    return {
      success: false,
      message:
        "Google Photos is not connected! Please connect it in the settings page.",
    };
  if (!tokens.index || tokens.index === "error") {
    return {
      success: false,
      message: "Library is not indexed! Please index it in the settings page.",
    };
  }
  let token;
  if (!tokens.access) {
    token = await generateNewGooglePhotosAccessToken(tokens.refresh);
  } else {
    token = tokens.access;
  }

  if (token == null) {
    return {
      success: false,
      message:
        "Failed to access Google Photos. Please reconnect it in the settings page.",
    };
  }
  const index = tokens.index as { [year: number]: number[] };
  let totalWeight = 0;
  for (const key of Object.keys(index)) {
    let year = Number(key);
    let months = index[year];
    for (const month of months) {
      totalWeight += month;
    }
  }

  let images = [];
  let imageids: string[] = [];

  setProgress(0);
  let progress = 0;

  let requests = 0;
  while (images.length < 1) {
    console.log("Choosing image " + images.length + " of " + 1);
    let chosenYear = -1,
      chosenMonth = -1,
      chosenDay = -1;
    let chosenWeight = randomInt(0, totalWeight - 1);
    let weightSum = 0;
    chooser: for (const key of Object.keys(index)) {
      let year = Number(key);
      let months = index[year];
      for (let month = 0; month < months.length; month++) {
        let weight = months[month];
        weightSum += weight;
        if (weightSum > chosenWeight) {
          chosenYear = year;
          chosenMonth = month + 1;
          if (weight > 300) {
            chosenDay = randomInt(1, 28);
          } else if (weight > 100) {
            chosenDay = randomInt(1, 20);
          } else {
            chosenDay = 1;
          }
          break chooser;
        }
      }
    }
    console.log(chosenYear + "-" + chosenMonth + "-" + chosenDay);
    requests++;
    const req = await fetch(
      "https://photoslibrary.googleapis.com/v1/mediaItems:search",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          pageSize: 100,
          orderBy: "MediaMetadata.creation_time",
          filters: {
            dateFilter: {
              ranges: [
                {
                  startDate: {
                    year: chosenYear,
                    month: chosenMonth,
                    day: chosenDay,
                  },
                  endDate: {
                    year: chosenYear,
                    month: chosenMonth,
                    day: 31,
                  },
                },
              ],
            },
          },
        }),
      }
    );
    const res = { data: await req.json() };
    if (!res.data.mediaItems) continue;
    let image = null;
    let left: any[] = res.data.mediaItems.map((image: any, i: number) => i); // list of left indexes
    let start = left.length;
    while (left.length > 0) {
      // i will be a completely random index from left
      let index = randomInt(0, left.length - 1);
      let i = left[index];
      // console.log(i);
      left.splice(index, 1);
      if (!res.data.mediaItems[i].mimeType.startsWith("image")) {
        continue;
      }
      if (imageids.includes(res.data.mediaItems[i].id)) continue;
      if (
        new Date(
          res.data.mediaItems[i].mediaMetadata.creationTime
        ).getFullYear() !== chosenYear
      ) {
        console.log(
          "Year mismatch: " +
            chosenYear +
            " vs " +
            new Date(
              res.data.mediaItems[i].mediaMetadata.creationTime
            ).getFullYear()
        );
        continue;
      }
      if (
        Math.abs(
          new Date(
            res.data.mediaItems[i].mediaMetadata.creationTime
          ).getMonth() - chosenMonth
        ) > 1
      ) {
        console.log(
          "Month proboem " +
            chosenMonth +
            " vs " +
            new Date(
              res.data.mediaItems[i].mediaMetadata.creationTime
            ).getMonth()
        );
        continue;
      }
      image = res.data.mediaItems[i];
      console.log(
        "Found image after repeating " + (start - left.length) + " times"
      );
      break;
    }
    if (!image) {
      console.log("Didn't find image after 100 tries");
      continue;
    }
    // const image =
    //   res.data.mediaItems[randomInt(0, res.data.mediaItems.length - 1)];
    // if (!image.mimeType.startsWith("image")) continue;
    // if (imageids.includes(image.id)) continue;
    // if (new Date(image.mediaMetadata.creationTime).getFullYear() !== year)
    //   continue;
    // if (
    //   Math.abs(new Date(image.mediaMetadata.creationTime).getMonth() - month) >
    //   1
    // )
    //   continue;
    images.push(image);
    imageids.push(image.id);
    if (images.length > progress) {
      progress = images.length;
      setProgress(progress);
    }
  }

  console.log("Requests: " + requests);

  return {
    success: true,
    image: {
      url: images[0].baseUrl,
      date: images[0].mediaMetadata.creationTime,
    },
  };
}

export async function selectRandomPhotosFromLibrary(amount: number) {
  // TODO: Limit to 1 request per 5 minutes (or find a better algorithm 😉)
  if (amount < 5 || amount > 25)
    return { success: false, message: "Photo count must be between 5 and 25" };
  const tokens = await getGooglePhotosToken();
  if (!tokens)
    return {
      success: false,
      message:
        "Google Photos is not connected! Please connect it in the settings page.",
    };
  if (!tokens.index || tokens.index === "error") {
    return {
      success: false,
      message: "Library is not indexed! Please index it in the settings page.",
    };
  }
  const token = await generateNewGooglePhotosAccessToken(tokens.refresh);
  if (!token)
    return {
      success: false,
      message:
        "Failed to access Google Photos. Please reconnect it in the settings page.",
    };
  console.log("choosing");
  const index = tokens.index as { [year: number]: number[] };
  let totalWeight = 0;
  for (const key of Object.keys(index)) {
    let year = Number(key);
    console.log("Year: " + year);
    let months = index[year];
    for (const month of months) {
      totalWeight += month;
    }
  }

  let images = [];
  let imageids: string[] = [];

  setProgress(0);
  let progress = 0;

  let requests = 0;
  while (images.length < amount) {
    console.log("Choosing image " + images.length + " of " + amount);
    let chosenYear = -1,
      chosenMonth = -1,
      chosenDay = -1;
    let chosenWeight = randomInt(0, totalWeight - 1);
    let weightSum = 0;
    chooser: for (const key of Object.keys(index)) {
      let year = Number(key);
      let months = index[year];
      for (let month = 0; month < months.length; month++) {
        let weight = months[month];
        weightSum += weight;
        if (weightSum > chosenWeight) {
          chosenYear = year;
          chosenMonth = month + 1;
          if (weight > 300) {
            chosenDay = randomInt(1, 28);
          } else if (weight > 100) {
            chosenDay = randomInt(1, 20);
          } else {
            chosenDay = 1;
          }
          break chooser;
        }
      }
    }
    console.log(chosenYear + "-" + chosenMonth + "-" + chosenDay);
    requests++;
    const req = await fetch(
      "https://photoslibrary.googleapis.com/v1/mediaItems:search",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          pageSize: 100,
          orderBy: "MediaMetadata.creation_time",
          filters: {
            dateFilter: {
              ranges: [
                {
                  startDate: {
                    year: chosenYear,
                    month: chosenMonth,
                    day: chosenDay,
                  },
                  endDate: {
                    year: chosenYear,
                    month: chosenMonth,
                    day: 31,
                  },
                },
              ],
            },
          },
        }),
      }
    );
    const res = { data: await req.json() };
    if (!res.data.mediaItems) continue;
    let image = null;
    let left: any[] = res.data.mediaItems.map((image: any, i: number) => i); // list of left indexes
    let start = left.length;
    while (left.length > 0) {
      // i will be a completely random index from left
      let index = randomInt(0, left.length - 1);
      let i = left[index];
      // console.log(i);
      left.splice(index, 1);
      if (!res.data.mediaItems[i].mimeType.startsWith("image")) {
        continue;
      }
      if (imageids.includes(res.data.mediaItems[i].id)) continue;
      if (
        new Date(
          res.data.mediaItems[i].mediaMetadata.creationTime
        ).getFullYear() !== chosenYear
      ) {
        console.log(
          "Year mismatch: " +
            chosenYear +
            " vs " +
            new Date(
              res.data.mediaItems[i].mediaMetadata.creationTime
            ).getFullYear()
        );
        continue;
      }
      if (
        Math.abs(
          new Date(
            res.data.mediaItems[i].mediaMetadata.creationTime
          ).getMonth() - chosenMonth
        ) > 1
      ) {
        console.log(
          "Month proboem " +
            chosenMonth +
            " vs " +
            new Date(
              res.data.mediaItems[i].mediaMetadata.creationTime
            ).getMonth()
        );
        continue;
      }
      image = res.data.mediaItems[i];
      console.log(
        "Found image after repeating " + (start - left.length) + " times"
      );
      break;
    }
    if (!image) {
      console.log("Didn't find image after 100 tries");
      continue;
    }
    // const image =
    //   res.data.mediaItems[randomInt(0, res.data.mediaItems.length - 1)];
    // if (!image.mimeType.startsWith("image")) continue;
    // if (imageids.includes(image.id)) continue;
    // if (new Date(image.mediaMetadata.creationTime).getFullYear() !== year)
    //   continue;
    // if (
    //   Math.abs(new Date(image.mediaMetadata.creationTime).getMonth() - month) >
    //   1
    // )
    //   continue;
    images.push(image);
    imageids.push(image.id);
    if (images.length > progress) {
      progress = images.length;
      setProgress(progress);
    }
  }

  console.log("Requests: " + requests);

  return {
    success: true,
    images: images.map((i) => {
      return { url: i.baseUrl, date: i.mediaMetadata.creationTime };
    }),
  };
}

export async function selectRandomPhotosFromAlbum(
  album: string,
  amount: number
) {
  // TODO: Limit to 1 request per 5 minutes (or find a better algorithm 😉)
  if (amount < 5 || amount > 25)
    return { success: false, message: "Photo count must be between 5 and 25" };
  const tokens = await getGooglePhotosToken();
  if (!tokens)
    return {
      success: false,
      message:
        "Google Photos is not connected! Please connect it in the settings page.",
    };
  if (!tokens.index || tokens.index === "error") {
    return {
      success: false,
      message: "Library is not indexed! Please index it in the settings page.",
    };
  }
  const token = await generateNewGooglePhotosAccessToken(tokens.refresh);
  if (!token)
    return {
      success: false,
      message:
        "Failed to access Google Photos. Please reconnect it in the settings page.",
    };
  console.log("choosing from album");

  setProgress(0);
  let progress = 0;

  let requests = 0;

  let allImages: any[] = [];
  let images = [];
  let spareImages = [];
  let next = null;

  do {
    let payload;
    if (next) {
      payload = {
        albumId: album,
        pageSize: 100,
        pageToken: next,
      };
    } else {
      payload = {
        albumId: album,
        pageSize: 100,
      };
    }
    requests++;
    const ress = await fetch(
      "https://photoslibrary.googleapis.com/v1/mediaItems:search",
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    const res: any = await ress.json();
    console.log("Found " + res.mediaItems.length + " images");
    progress += res.mediaItems.length;
    setProgress(progress);
    for (const item of res.mediaItems) {
      if (!item.mimeType.startsWith("image")) continue;
      allImages.push(item);
    }
    next = res.nextPageToken;
  } while (next);
  if (allImages.length <= amount) {
    return { success: false, message: "Not enough picture in album." };
  }
  let selectedIndexes: number[] = [];
  // let invalid = 0;
  while (selectedIndexes.length < amount) {
    let index = randomInt(0, allImages.length - 1);
    if (selectedIndexes.includes(index)) continue;
    selectedIndexes.push(index);
  }
  for (const index of selectedIndexes) {
    images.push(allImages[index]);
  }

  let selectedIndexes2: number[] = [];
  while (
    selectedIndexes.length < amount + 30 &&
    selectedIndexes.length < allImages.length
  ) {
    let index = randomInt(0, allImages.length - 1);
    if (selectedIndexes.includes(index)) continue;
    selectedIndexes.push(index);
    selectedIndexes2.push(index);
  }
  for (const index of selectedIndexes2) {
    spareImages.push(allImages[index]);
  }

  console.log("Requests: " + requests);

  return {
    success: true,
    images: images.map((i) => {
      return { url: i.baseUrl, date: i.mediaMetadata.creationTime };
    }),
    spareImages: spareImages.map((i) => {
      return { url: i.baseUrl, date: i.mediaMetadata.creationTime };
    }),
  };
}
