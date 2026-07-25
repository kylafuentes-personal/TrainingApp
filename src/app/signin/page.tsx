import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { signInAction } from "@/app/actions/auth";
import { currentUser } from "@/lib/auth";

export default async function SignInPage(props: PageProps<"/signin">) {
  if (await currentUser()) redirect("/dashboard");
  const { next } = await props.searchParams;

  return (
    <div className="flex justify-center px-6 py-16">
      <AuthForm mode="signin" action={signInAction} next={typeof next === "string" ? next : undefined} />
    </div>
  );
}
