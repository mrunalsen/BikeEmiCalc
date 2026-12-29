# Vehicle EMI & Affordability Calculator

Works for any vehicle: bike, scooter, car and so on. The model comes from
`Zero1 Bike Affordability Calculator.xlsx`. A vehicle counts as affordable
when its average monthly ownership cost is 15% or less of monthly income after tax.

```sh
npm install
npm run dev      # local development
npm run build    # production build in dist/
```

The formulas live in `src/lib/calc.ts`, with spreadsheet cell references in comments.
