import React, { useCallback, useEffect, useState } from "react";

const GameInstructions = ({ close }: { close: any }) => {
  return (
    <div className="h-full w-full fixed top-0 left-0 z-[999] flex items-center justify-center bg-black/30 text-black cursor-auto">
      <div className="bg-sky-900 h-[700px] overflow-hidden rounded-lg max-h-[95%] w-[400px] max-w-[95%] relative">
        <div className="h-full overflow-y-auto relative">
          <div className="items-center flex flex-col pt-10 pb-8 justify-between h-[1000px] w-full">
            <CompInst
              head="Get Ready:"
              text="In each round, a picture will appear on the screen. Your task is to guess the exact date it was taken by selecting the correct year, month, and day."
            />
            <CompInst
              head="Make Your Guess:"
              text="Select your answer for each part of the date: first the year, then the month, and finally the day. Accuracy is key, so choose carefully!"
            />
            <CompInst
              head="Earn Points:"
              text="Points are awarded based on how close your answer is to the actual date. The more accurate your guess is, the more points you'll receive."
            />
            <CompInst
              head="Track Your Progress:"
              text="After each round, you'll see your current score and how you rank against other players. The player with the highest score at the end of the game is the winner!"
            />
            <CompInst
              head="Hints for Success:"
              text="Look closely at details in the picture that might hint at the season, event, or time period. Good luck guessing! "
            />
          </div>
        </div>
        <div
          onClick={() => {
            close();
          }}
          className="absolute right-4 top-4 drop-shadow bg-white rounded-full size-10 cursor-pointer"
        >
          <div className="material-symbols-outlined text-4xl ">close</div>
        </div>
      </div>
    </div>
  );
};

const CompInst = ({ head, text }: { head: string; text: string }) => {
  return (
    <div className="w-[90%] rounded-lg shrink-0 bg-sky-400 font-bold text-xl flex flex-col items-center justify-center p-2">
      {head}
      <br />
      <span className="font-medium">{text}</span>
    </div>
  );
};

export default GameInstructions;
