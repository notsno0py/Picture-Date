"use client";
import { indexLibrary } from "@/actionsGoogle";
import React from "react";

const TestIndex = () => {
  return (
    <div
      onClick={() => {
        indexLibrary();
      }}
    >
      TestIndex
    </div>
  );
};

export default TestIndex;
