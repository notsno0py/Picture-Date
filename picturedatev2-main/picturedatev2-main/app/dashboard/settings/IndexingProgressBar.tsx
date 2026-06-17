"use client";
import ProgressBar from "@/app/components/ProgressBar";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

const IndexingProgressBar = () => {
  const [progress, setProgress] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const initial = async () => {
      const res = await fetch("/host/progress");
      const progress = await res.text();
      setProgress(Number.parseInt(progress));
    };
    initial();
    let inter = setInterval(async () => {
      const res = await fetch("/host/progress");
      const progress = Number.parseInt(await res.text());
      setProgress(progress);
      if (progress === 100) {
        router.refresh();
      }
    }, 5000);

    return () => {
      clearInterval(inter);
    };
  }, [router]);

  return <ProgressBar max={100} value={progress} />;
};

export default IndexingProgressBar;
