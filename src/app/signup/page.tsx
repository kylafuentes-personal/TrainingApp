import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { signUpAction } from "@/app/actions/auth";
import { currentUser } from "@/lib/auth";

export default async function SignUpPage(props: PageProps<"/signup">) {
  if (await currentUser()) redirect("/dashboard");
  const { next } = await props.searchParams;

  return (
    <div className="flex justify-center px-6 py-16">
      <AuthForm mode="signup" action={signUpAction} next={typeof next === "string" ? next : undefined} />
    </div>
  );
}
