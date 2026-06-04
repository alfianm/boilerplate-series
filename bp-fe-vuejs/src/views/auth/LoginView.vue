<template>
  <Card class="shadow-lg">
    <CardHeader class="space-y-1 text-center">
      <CardTitle class="text-2xl font-extrabold tracking-tight">Welcome Back</CardTitle>
      <CardDescription>
        Enter your credentials to access your dashboard
      </CardDescription>
    </CardHeader>
    <CardContent>
      <LoginForm />
    </CardContent>
    <CardFooter class="flex flex-wrap items-center justify-center gap-1 border-t border-slate-200/60 dark:border-zinc-800/60 pt-4 text-sm text-slate-500 dark:text-zinc-400">
      Don't have an account?
      <router-link to="/register" class="font-semibold text-primary hover:underline">
        Sign up
      </router-link>
    </CardFooter>
  </Card>
</template>
