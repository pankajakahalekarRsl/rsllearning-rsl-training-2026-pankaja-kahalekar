Q1.
Answer: B. `"two"`
Because `as const` makes the array a constant tuple with literal types: [1, "two", 3]
Therefore, typeof `arr[1]` is `"two"`.

---

Q2. 
Answer: B. Error: Property 'y' does not exist on type `C`
`y`is an optional property in an interface, hence it's not mendatory for implementing class to implement/declare it. Since Class `C` doesn't declare `y` in it, calling property `y` with instance of class `C` is invalid.

---

Q3. 
Answer: B. Compile-time error
Status.Active and Level.Active both have the runtime value "ACTIVE", but they belong to different string enums. TypeScript preserves the distinction between the enum types, so Level.Active cannot be passed to a function expecting Status.
---

Q4. 
Answer:C. `never`

The intersection requires `id` to be both `number`and `string` simultaneously. Since no value can satisfy both, `A["id"]` becomes `never`.

---

Q5.
Answer: B. Compile-time error
The `triangle` case is missing, so not every execution path returns a `number`. TypeScript reports an error because the function promises to return `number` but can reach the end without returning.
