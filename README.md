# Bike Affordability Calculator

A web version of `Zero1 Bike Affordability Calculator.xlsx`. A bike counts as affordable
when its average monthly ownership cost is 15% or less of monthly income after tax.

```sh
npm install
npm run dev      # local development
npm run build    # production build in dist/
```

The formulas live in `src/lib/calc.ts`, with spreadsheet cell references in comments.
