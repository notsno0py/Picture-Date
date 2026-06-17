import React, { useContext, useState } from "react";
import { motion } from "framer-motion";
import { AppContext } from "../App";
import { AppContextType, DAYS_IN_MONTH, MONTHS } from "../types";

const Question = () => {
  const { settings, data } = useContext(AppContext) as AppContextType;
  const [selection, setSelection] = useState([-1, -1, -1]);
  const [openMenu, setOpenMenu] = useState<"month" | "year" | "day">("year");

  return (
    <motion.div className="w-full h-full flex flex-col items-center justify-center">
      <h1 className="text-sky-400 rounded font-bold text-3xl mb-10">
        When was the picture taken?
      </h1>
      <div
        className="flex
       flex-col justify-start h-[440px] mb-10 max-h-[70%] w-full text-left"
      >
        {/* <input
          type="range"
          min={0}
          max={11}
          step={1}
          value={selection[0]}
          onChange={(e) => {
            setSelection([+e.target.value, selection[1]]);
            data.selected = [+e.target.value, selection[1]];
          }}
          className="vertical h-full"
        />
        <input
          type="range"
          min={settings!.yearRange[0]}
          max={settings!.yearRange[1]}
          step={1}
          value={selection[1]}
          onChange={(e) => {
            setSelection([selection[0], +e.target.value]);
            data.selected = [selection[0], +e.target.value];
          }}
          className="vertical h-full"
        /> */}
        <div className="flex">
          <h1 className="rounded font-bold text-2xl bg-sky-400 px-2">
            Year: {selection[1] === -1 ? "Unselected" : selection[1]}
          </h1>
          <button
            className={`text-white font-bold ml-4 text-lg duration-150 ${
              openMenu === "year" && "opacity-0"
            }`}
            onClick={() => setOpenMenu("year")}
          >
            Change
          </button>
        </div>
        <div
          className={`flex gap-2 mt-3 bg-white/20 rounded-lg flex-wrap justify-center overflow-y-auto duration-300 ${
            openMenu === "year" ? "h-full p-2 mb-1" : "h-0"
          }`}
        >
          {Array.from(
            { length: settings!.yearRange[1] - settings!.yearRange[0] + 1 },
            (_, i) => i + settings!.yearRange[0]
          ).map((year) => (
            <div
              key={year}
              onClick={() => {
                setSelection([selection[0], year, selection[2]]);
                data.selected = [selection[0], year];
                if (settings!.dateMode !== "year") {
                  setOpenMenu("month");
                }
              }}
              className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg duration-300 active:translate-y-[1px] select-none ${
                selection[1] === year
                  ? "bg-[#ffbf00] scale-100 cursor-default"
                  : "bg-sky-400 hover:scale-95 cursor-pointer"
              }`}
            >
              {year}
            </div>
          ))}
        </div>

        {(settings!.dateMode === "month" || settings!.dateMode === "day") && (
          <>
            <div
              className={`flex duration-300 ${openMenu !== "month" && "mt-2"}`}
            >
              <h1 className="rounded font-bold text-2xl bg-sky-400 px-2">
                Month:{" "}
                {selection[0] === -1 ? "Unselected" : MONTHS[selection[0]]}
              </h1>
              <button
                className={`text-white font-bold ml-4 text-lg duration-150 ${
                  openMenu === "month" && "opacity-0"
                }`}
                onClick={() => setOpenMenu("month")}
              >
                Change
              </button>
            </div>
            <div
              className={`relative mt-3 bg-white/20 rounded-lg overflow-hidden duration-300 ${
                openMenu === "month" ? "h-full" : "h-0"
              }`}
            >
              <div className="absolute inset-0 overflow-y-auto">
                <div className="grid grid-flow-col grid-cols-2 grid-rows-6 gap-2 p-2">
                  {MONTHS.map((month, index) => (
                    <div
                      key={month}
                      onClick={() => {
                        setSelection([index, selection[1], selection[2]]);
                        data.selected = [index, selection[1]];
                        if (settings!.dateMode === "day") {
                          setOpenMenu("day");
                        }
                      }}
                      className={`rounded-full h-12 flex items-center justify-center font-bold text-lg duration-300 active:translate-y-[1px] select-none ${
                        selection[0] === index
                          ? "bg-[#ffbf00] scale-100 cursor-default"
                          : "bg-sky-400 hover:scale-95 cursor-pointer"
                      }`}
                    >
                      {month}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
        {settings!.dateMode === "day" && (
          <>
            <div
              className={`flex duration-300 ${openMenu !== "day" && "mt-2"}`}
            >
              <h1 className="rounded font-bold text-2xl bg-sky-400 px-2">
                Day: {selection[2] === -1 ? "Unselected" : selection[2]}
              </h1>
              <button
                className={`text-white font-bold ml-4 text-lg duration-150 ${
                  openMenu === "day" && "opacity-0"
                }`}
                onClick={() => {
                  if (selection[0] !== -1) setOpenMenu("day");
                }}
              >
                Change
              </button>
            </div>
            <div
              className={`flex gap-2 mt-3 bg-white/20 rounded-lg flex-wrap justify-center overflow-y-auto duration-300 ${
                openMenu === "day" ? "h-full p-2 mb-1" : "h-0"
              }`}
            >
              {Array.from(
                { length: DAYS_IN_MONTH[selection[0]] },
                (_, i) => i + 1
              ).map((day) => (
                <div
                  key={day}
                  onClick={() => {
                    setSelection([selection[0], selection[1], day]);
                    data.selected = [selection[0], selection[1], day];
                  }}
                  className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg duration-300 active:translate-y-[1px] select-none ${
                    selection[2] === day
                      ? "bg-[#ffbf00] scale-100 cursor-default"
                      : "bg-sky-400 hover:scale-95 cursor-pointer"
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      <h1 className="bg-sky-400 px-3 py-1 rounded font-bold text-3xl">
        {settings!.dateMode === "day" &&
          (selection[2] === -1 ? "-- " : selection[2] + " ")}
        {(settings!.dateMode === "day" || settings!.dateMode === "month") &&
          (selection[0] === -1 ? "------ " : MONTHS[selection[0]] + " ")}
        {selection[1] === -1 ? "----" : selection[1]}
      </h1>
    </motion.div>
  );
};

export default Question;
