import tailwind from "bun-plugin-tailwind";

const outfile = "./dist/jobservatory";

const result = await Bun.build({
  entrypoints: ["./src/server/index.ts"],
  compile: { outfile },
  plugins: [tailwind],
  minify: true,
  sourcemap: "linked",
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
});

if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

console.log(`Built ${outfile}`);
