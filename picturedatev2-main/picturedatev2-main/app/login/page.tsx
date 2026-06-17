import React from "react";
import Link from "next/link";
import Login from "./Login";
import Signup from "./Signup";
import Separator from "../components/Separator";

const LoginPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) => {
  return (
    <div className="min-h-lvh flex justify-center items-center">
      <div className="flex-col flex items-center">
        <h1 className="text-3xl font-bold mb-5 text-center">
          {searchParams.signup ? "Create an Account" : "Welcome to PictureDate"}
        </h1>
        {searchParams.signup ? <Signup /> : <Login />}
        <div className="mb-8"></div>
        <Separator text="or" />
        <Link href="/login/oauth2/google" className="w-full">
          <button className="py-2 px-4 rounded-3xl w-full mt-8 font-medium text-[1.3rem] disabled:text-black/40 border-black/40 border-[1px] relative">
            Continue with Google
            <div className="absolute left-0 top-0 h-full flex items-center pl-3">
              <img src="/google.svg" alt="" className="w-8" />
            </div>
          </button>
        </Link>
        <div className="mt-4">
          {searchParams.signup
            ? "Already have an account?"
            : "Don't have an account?"}{" "}
          <Link
            href={searchParams.signup ? "/login" : "/login?signup=true"}
            className="text-blue-600 underline"
          >
            {searchParams.signup ? "Log in" : "Sign up"}
          </Link>
        </div>
        {!searchParams.signup && (
          <Link href="/login/reset" className="text-blue-600 underline">
            Forgot password?
          </Link>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
