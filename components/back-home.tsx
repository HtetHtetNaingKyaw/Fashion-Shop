import Link from "next/link";
import { Button } from "./ui/button";
import { MoveLeft } from "lucide-react";

const BackToHome = () => {
  return (
    <Button variant={"ghost"} className={"w-fit px-0"}>
      <Link href={"/"} className="flex items-center gap-2">
        <MoveLeft />
        <div className="">Back To Product</div>
      </Link>
    </Button>
  );
};

export default BackToHome;
