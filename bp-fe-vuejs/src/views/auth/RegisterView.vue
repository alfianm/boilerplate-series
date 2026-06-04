<template>
  <Card class="shadow-lg">
    <CardHeader class="space-y-1 text-center">
      <CardTitle class="text-2xl font-extrabold tracking-tight">Create an Account</CardTitle>
      <CardDescription>
        Enter your details to register a new account
      </CardDescription>
    </CardHeader>
    <CardContent>
      <RegisterForm />
    </CardContent>
    <CardFooter class="flex flex-wrap items-center justify-center gap-1 border-t border-slate-200/60 dark:border-zinc-800/60 pt-4 text-sm text-slate-500 dark:text-zinc-400">
      Already have an account?
      <router-link to="/login" class="font-semibold text-primary hover:underline">
        Sign in
      </router-link>
    </CardFooter>
  </Card>
</template>
