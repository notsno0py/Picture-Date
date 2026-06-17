import { getAccount } from "@/appwrite";
import Link from "next/link";
import { logout } from "@/actions";

const Navbar = async ({
  dark,
  dashboard,
  welcome,
}: {
  dark?: boolean;
  dashboard?: boolean;
  welcome?: boolean;
}) => {
  const account = await getAccount();

  // if (!ready) return null;

  return (
    <div
      className={`${
        dark
          ? ` ${
              welcome
                ? "bg-slate-400/10 border-gray-700/40"
                : "bg-black/20 border-black/10"
            } backdrop-blur-sm text-white`
          : "bg-white border-[#e9e9e9] text-black"
      } border-b-[1px] border-solid flex justify-between px-4 py-3 sticky top-0 z-40 `}
    >
      <div className="flex items-center">
        <Link href="/" className={dashboard ? "hidden md:block" : ""}>
          <h1 className="font-bold text-3xl">PictureDate!</h1>
        </Link>
      </div>

      <div>
        {!account ? (
          <Link href="/login">
            <button className="bg-sky-200 px-3 py-2 rounded-md hover:bg-sky-300 duration-300 text-sky-700 hover:text-black">
              Log in
            </button>
          </Link>
        ) : (
          <form action={logout} className="flex items-center justify-center">
            <Link href="/admin">
              <button className="bg-red-300 px-3 py-2 rounded-md text-black hover:bg-red-400 duration-300 mr-2">
                Admin
              </button>
            </Link>
            <Link href="/dashboard">
              <button className="bg-orange-300 px-3 py-2 rounded-md text-black hover:bg-orange-400 duration-300 mr-2">
                Dashboard
              </button>
            </Link>
            <button
              className="bg-sky-200 px-3 py-2 rounded-md hover:bg-sky-300 duration-300 text-sky-700 hover:text-black"
              // onClick={async () => {
              //   await account.deleteSession("current");
              //   setUser!(undefined);
              //   router.push("/login");
              // }}
            >
              Log out
            </button>
          </form>
        )}
        {!account && (
          <Link href="/login?signup=true">
            <button className="bg-sky-400 px-3 py-2 rounded-md hover:bg-sky-500 duration-300 ml-2">
              Sign up
            </button>
          </Link>
        )}
      </div>
    </div>
  );
};

export default Navbar;
