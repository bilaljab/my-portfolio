# Bilal Jabasini, data analyst

My portfolio site: [bilal-jabasini.vercel.app](https://bilal-jabasini.vercel.app)

The page opens with one set of squares, drawn from the projects' own data. Pick a project and the squares regroup to show its main finding.

| Project | Finding | Code |
| --- | --- | --- |
| New York City Council funding | 82% of $4.99B has no program name on record | [Repository](https://github.com/bilaljab/NYC-Funding-Strategic-Audit) |
| Online retail | The top 10% of customers bring in 61% of revenue | [Repository](https://github.com/bilaljab/online-retail-analytics) |
| Game market | Games scoring 8.5 or higher sold about three times as many copies | [Repository](https://github.com/bilaljab/Game-Market-Intelligence-Pipeline) |
| Sales warehouse | All 33 checks passed and the totals match the source | [Repository](https://github.com/bilaljab/Ecommerce-DWH-SSIS) |
| Layoffs (guided practice) | The first nine weeks of 2023 had 78% as many layoffs as all of 2022 | [Cleaning](https://github.com/bilaljab/Layoffs-Data-Cleaning-with-MySQL), [analysis](https://github.com/bilaljab/EDA-on-Layoffs-Data-using-MySQL) |
| Data professionals survey (guided practice) | Data scientists reported $94K on average, from only 25 answers | [Repository](https://github.com/bilaljab/Survey-Analyst-PowerBI) |

## Run it

```bash
npm install
npm run dev      # local development
npm run build    # production build, prerendered to dist/index.html
npm run preview  # serve the production build
```

Built with React 19 and Vite 7. The charts are prerendered SVG, and a small canvas script (`src/engine.js`) moves the squares. There is no chart or animation library.

## Where the numbers come from

`scripts/build_data.py` turns the project datasets into `src/data.json`. It also checks the headline figures and fails if the data no longer supports them. The warehouse figures come from the validation results in its repository. The internship figures were counted from the 15,785,438 tweets and the marketplace orders I worked with there. Neither is part of this script.

```bash
python scripts/build_data.py path/to/folder-with-the-project-repos
```

## Contact

[bilal.jabasini@gmail.com](mailto:bilal.jabasini@gmail.com) or [LinkedIn](https://www.linkedin.com/in/bilal-jabasini)
