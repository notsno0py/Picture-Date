import Image from "next/image";
import Navbar from "../components/Navbar";
import SquareDesign from "./SquareDesign";
import SquareSteps from "./SquareSteps";
import SquarePacks from "./SquarePacks";
import AnimatedArrow from "./AnimatedArrow";
import "./welcomeStyles.css";
import Learning from "./Learning";
import Title from "./Title";
import TitleTwo from "./TitleTwo";

// function isInViewport(elementRef: React.RefObject<HTMLElement>): boolean {
//   if (!elementRef.current) return false;

//   const rect = elementRef.current.getBoundingClientRect();
//   const windowHeight =
//     window.innerHeight || document.documentElement.clientHeight;
//   const windowWidth = window.innerWidth || document.documentElement.clientWidth;

//   return (
//     rect.top >= 0 &&
//     rect.left >= 0 &&
//     rect.bottom <= windowHeight &&
//     rect.right <= windowWidth
//   );
// }

const Welcome = () => {
  return (
    <div className="h-lvh overflow-y-auto bg-[#0e0e0e] relative text-white">
      <Navbar dark={true} welcome={true} />

      <div className="aurora aurora1"></div>
      <div className="aurora aurora2"></div>
      <div className="aurora aurora3"></div>
      <div className="aurora aurora4"></div>
      <div className="aurora aurora5"></div>
      <div className="aurora aurora6"></div>
      <div className="aurora aurora7"></div>

      <div
        className="w-full flex flex-col items-center justify-center relative z-30"
        style={{
          height: "calc(100vh - 160px)",
        }}
      >
        <div className="relative h-[500px] w-[93vw] md:w-[800px] border-[1px] border-gray-700/40 rounded-xl">
          <div className="absolute top-0 left-0 w-full h-full rounded-xl blur-md shadow-lg backdrop-blur-[60px]"></div>
          <div className="absolute top-0 left-0 w-full h-full flex flex-col justify-center z-10">
            <div className="text-5xl md:text-7xl font-bold text-center text-white">
              Welcome to PictureDate!
            </div>
            <div className="text-center text-xl md:text-2xl mt-10 max-w-90% px-4 md:px-9 text-white">
              Welcome to PictureDate, where memories come alive. Play, connect,
              and relive special moments with loved ones through exciting games
              that blend fun with cherished memories.
            </div>
            <div className="flex justify-center w-full ">
              <a href="/login?signup=true">
                <button className="text-center text-xl w-[150px] mt-12 px-3 py-2 rounded-full hover:bg-sky-300 duration-300 bg-gray-600 text-white hover:text-black">
                  Play now
                </button>
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full flex items-center flex-col md:flex-row md:justify-center gap-4 px-5 flex-wrap">
        <SquareDesign
          title="Accessibility"
          description="Play anywhere, anytime—perfect for quick family fun or school activities."
          icon="/icons/group-icon.svg"
        />
        <SquareDesign
          title="Engagement"
          description="Get everyone involved with fun challenges and friendly competition!"
          icon="/icons/engagement-icon.svg"
        />
        <SquareDesign
          title="Inclusivity"
          description="Everyone can join in, from kids to grandparents, for a fun and meaningful time together."
          icon="/icons/inclusivity-icon.svg"
        />
        <SquareDesign
          title="Educational"
          description="Master timelines and memorable moments through fun, interactive gameplay!"
          icon="/icons/education-icon.svg"
        />
      </div>
      <Learning></Learning>
      <Title></Title>
      <div className="w-full flex justify-center items-center gap-6 2xl:gap-0 flex-col xl:flex-row pt-[100px]">
        <SquareSteps number={1} title="Sign up!">
          <div className="size-[300px] mt-8">
            <img src={"/signup.png"} alt="image" className=" rounded-xl" />
          </div>
        </SquareSteps>
        <AnimatedArrow
          width={260}
          height={500}
          extra={-20}
          path="M 167.131 45.472 C 192.377 8.411 249.112 -2.147 262.75 28.294 C 276.387 58.736 252.035 134.716 232.065 212.158 C 212.096 289.599 196.511 368.501 195.78 419.398 C 195.049 470.295 209.173 493.188 237.179 481.011 C 265.185 468.835 307.072 421.59 328.259 396.506 C 349.446 371.423 349.933 368.5 350.176 367.039 L 350.419 365.578 L 354.71 391.096 L 350.737 365.556 L 326.333 375.205"
        />
        <SquareSteps number={2} title="Choose!">
          <div className="size-[350px] mt-12">
            <img src={"/choose.png"} alt="image" className=" rounded-xl" />
          </div>
        </SquareSteps>
        <AnimatedArrow
          width={260}
          height={500}
          extra={-20}
          path="M 173.105 432.936 C 189.248 448.464 232.854 497.909 261.78 489.49 C 290.706 481.071 304.955 443.078 292.866 377.884 C 280.777 312.692 242.353 220.3 225.946 159.641 C 209.54 98.98 205.957 67.932 215.434 43.22 C 224.91 18.505 252.393 4.365 276.869 9.593 C 301.346 14.82 348.524 49.851 348.524 49.851 L 339.347 25.601 C 342.774 24.184 350.872 49.533 348.992 49.851 C 354.477 51.909 327.461 53.233 323.444 53.456"
        />
        <SquareSteps number={3} title="Play!">
          <div className="size-[370px] mt-10">
            <img src={"/play.png"} alt="image" className=" rounded-xl" />
          </div>
        </SquareSteps>
      </div>
      <TitleTwo></TitleTwo>
      <div className="w-full flex justify-center flex-col px-4 gap-[50px] pt-[100px] xl:gap-[200px] xl:flex-row items-center">
        <SquarePacks title="Standard" price="FREE" freetrial="">
          <ul className="list-disc px-7">
            <li className="my-2">
              Enjoy up to{" "}
              <span className="text-sky-400">three exciting games</span> daily
              for free.
            </li>
            <li className="my-2">
              Access and create up to{" "}
              <span className="text-sky-400">three photo albums</span>.
            </li>
            <li className="my-2">
              Each album can hold up to{" "}
              <span className="text-sky-400">10 pictures</span>.
            </li>
            <li className="my-2">
              Play with up to{" "}
              <span className="text-sky-400">10 friends or family members</span>{" "}
              in a single game lobby.
            </li>
            <li className="my-2">
              {" "}
              Personalize your game with{" "}
              <span className="text-sky-400">
                custom emotes, avatars (including selfies), and decorations!
              </span>
            </li>
          </ul>
        </SquarePacks>
        <SquarePacks title="Premium" price="4.99$" freetrial="">
          <div className="absolute top-0 left-0 w-full h-full bg-sky-400 rounded-xl z-50"></div>
          {/* <ul className="list-disc px-7">
            <li className="my-2">
              Enjoy <span className="text-sky-400">a seamless, ad-free</span>{" "}
              experience.
            </li>
            <li className="my-2">
              Play{" "}
              <span className="text-sky-400">as many games as you want</span>,
              anytime!
            </li>
            <li className="my-2">
              Create and store an{" "}
              <span className="text-sky-400">
                unlimited number of photo albums
              </span>
            </li>
            <li className="my-2">
              Host <span className="text-sky-400">large game sessions</span>{" "}
              with <span className="text-sky-400">unlimited participants.</span>
            </li>
            <li className="my-2">
              Easily bring in albums{" "}
              <span className="text-sky-400">directly from Google Photos.</span>
            </li>
            <li className="my-2">
              Unlock{" "}
              <span className="text-sky-400">
                exclusive emotes and decorations
              </span>{" "}
              to personalize your game even more!
            </li>
          </ul> */}
        </SquarePacks>
      </div>
      <div className="h-[100px]"></div>
    </div>
  );
};

export default Welcome;
