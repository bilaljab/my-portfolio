import { useRef, useState } from "react";
import { nyc, retail, games } from "./data.json";
import { Hero } from "./stage.jsx";
import "./style.css";

const GH = "https://github.com/bilaljab";
const LINKEDIN = "https://www.linkedin.com/in/bilal-jabasini";
const HNG_REPORT = "https://app.powerbi.com/view?r=eyJrIjoiMTBhNGI5NWMtNDViMy00NTliLWIwY2MtN2Q3NzIzNzZkNzdmIiwidCI6IjFjY2E2YTVhLWRiYmItNDI0OS04OGYyLTNkNWRjMTNiMDVlZiIsImMiOjl9";
const EMAIL = "bilal.jabasini@gmail.com";

const SHOTS = {
  hng: { src: "hng-trends", w: 1280, h: 557, name: "Climate tweets by year", alt: "Two Power BI charts from 2008 to 2019: tweets by climate stance, peaking in 2018, and the share of aggressive tweets, falling from 35.32% to 24.21%" },
  nyc: { src: "nyc-dash", w: 968, h: 438, name: "Funding dashboard", alt: "Part of a Power BI page with total funding of $4.99 billion, a map of funded organizations, funding status and the ten largest agencies" },
  warehouse: { src: "warehouse-run", w: 620, h: 364, name: "Incremental load in SSIS", alt: "SSIS control flow with eight tasks, from the start of the batch through five dimensions and the sales facts, each with a green check mark" },
  model: { src: "nyc-model", w: 966, h: 717, name: "Star schema in Power BI", alt: "Data model with a funding transactions table linked to programs, agencies, organizations and locations" },
  retail: { src: "retail-exec", w: 1280, h: 720, name: "Executive summary", alt: "Power BI page with revenue, orders, monthly trend, country and segment charts" },
  customers: { src: "retail-cust", w: 1280, h: 720, name: "Customer analysis", alt: "Power BI page with customer segments, a table of the highest-spending at-risk or lost customers, and a scatter chart of recency against spend" },
  games: { src: "gaming-sum", w: 1280, h: 720, name: "Market summary", alt: "Power BI page with the yearly sales trend and a treemap of sales by genre" },
  scores: { src: "gaming-det", w: 1280, h: 720, name: "Details", alt: "Power BI page with score against sales, a console by genre table and top publishers" },
};

/* Which project shows each skill. Order matches USED_IN. */
const USED_IN = [["nyc", "NYC", "NYC funding"], ["warehouse", "DWH", "Sales data warehouse"], ["retail", "Shop", "Online shop"], ["games", "Games", "Video games"], ["intern", "HNG", "HNG Internship"], ["guided", "Guided", "Guided practice"]];
const SKILLS = [
  ["Power BI and DAX", "101111"],
  ["Python and pandas", "101110"],
  ["MySQL", "101111"],
  ["PostgreSQL", "000010"],
  ["SQL Server and T-SQL", "010000"],
  ["SSIS and incremental loads", "010000"],
  ["Star schema modeling", "110010"],
  ["Slowly changing dimensions", "010010"],
  ["Window functions", "101011"],
  ["Cohort and RFM analysis", "001000"],
  ["Power Query", "000101"],
  ["CTEs", "000011"],
];

const EXPERIENCE = [
  ["Oct 2026 to now", "Data Engineering Program, Data Pill", "In progress. Covers database management, data warehousing, SSIS and Python for data engineering."],
  ["Apr to Jun 2026", "Data Analyst Intern, HNG Internship", "Remote, on case studies. Loaded 15.8 million tweets into PostgreSQL and built 11 views, so Power BI reads summaries instead of raw rows. Designed a star schema with type 2 history for a bank. For an online marketplace, found that 28% of new customers (117 of 425) received an order within 30 days of signing up."],
  ["Feb 2026", "Job simulations, Forage", "Short virtual programs with BCG X, Tata and Electronic Arts, covering campaign budgets in Excel, a retail report in Power BI and KPIs for a mobile game."],
  ["2020 to 2025", "BSc in Informatics Engineering, IUST", "International University for Science and Technology, Damascus."],
  ["Part-time, 2017 to now", "Founder, Billy Store", "An online PlayStation games store for customers in Saudi Arabia. I use its sales patterns to set prices and product range."],
];

const CERTS = [
  ["CS50P: Programming with Python", "Harvard University"],
  ["Generative AI and AI Agents", "IBM and eYouth"],
  ["Generative AI for Data Analysis", "Microsoft, in progress"],
  ["McKinsey Forward", "McKinsey Academy, in progress"],
  ["Cloud Practitioner Essentials", "AWS Skill Builder"],
  ["IELTS Academic 7.0", "English, C1"],
];

function Ext({ href, children, className }) {
  return <a className={className} href={href} target="_blank" rel="noreferrer">{children}</a>;
}

function Numbers({ label, head, rows }) {
  return (
    <div className="scroll" tabIndex={0} role="region" aria-label={label}>
      <table className="numbers">
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map(([first, ...rest]) => (
            <tr key={first}><th scope="row">{first}</th>{rest.map((c, k) => <td key={k}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Project({ id, title, line, visual, link, did, second = "What the data can’t tell you", limits, children }) {
  return (
    <article id={`p-${id}`} className={`band ${id}`}>
      <div className="visual">{visual}</div>
      <div className="words">
        <h3>{title}</h3>
        <p className="line">{line}</p>
        <div className="foot">
          <details>
            <summary>How I did it</summary>
            <div className="more">
              <p>{did}</p>
              <h4>{second}</h4>
              <p>{limits}</p>
              {children}
            </div>
          </details>
          {link && <Ext className="repo" href={`${GH}/${link[0]}`}>{link[1]}</Ext>}
        </div>
      </div>
    </article>
  );
}

export default function App() {
  const dialog = useRef(null);
  const [shot, setShot] = useState(null);
  const open = (e, s) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    setShot(s);
    dialog.current.showModal();
  };
  const picture = (s) => (
    <a className="shot" href={`/${s.src}-1280.webp`} aria-label={`Enlarge: ${s.name}`} onClick={(e) => open(e, s)}>
      <img src={`/${s.src}-640.webp`} srcSet={`/${s.src}-640.webp 640w, /${s.src}-1280.webp ${s.w}w`}
        sizes="(min-width: 900px) 55vw, 92vw" width={s.w} height={s.h} alt={s.alt} loading="lazy" decoding="async" />
    </a>
  );

  return (
    <>
      <a className="skip" href="#work">Skip to work</a>
      <header className="top">
        <nav aria-label="Sections">
          <a href="#work">Work</a><a href="#skills">Skills</a><a href="#background">Background</a><a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <Hero>
          <div className="who">
            <img src="/bilal.webp" width="480" height="480" alt="" />
            <h1>Bilal Jabasini</h1>
            <p>Data analyst in Riyadh, available now</p>
            <p>Power BI, SQL and Python</p>
          </div>
          <p className="actions">
            <a className="button" href={`mailto:${EMAIL}`}>Email me</a>
            <Ext className="button line" href="/cv.pdf">CV (PDF)</Ext>
          </p>
        </Hero>

        <section className="hng">
          <div>
            <h2>At HNG I analyzed 15.8&nbsp;million tweets in PostgreSQL and Power BI</h2>
            <p className="line">The share of aggressive tweets about climate change fell from 35% in 2008 to 24% in 2019.</p>
            <p className="links"><Ext href={HNG_REPORT}>Open the Power BI report</Ext></p>
          </div>
          {picture(SHOTS.hng)}
        </section>

        <section id="work">
          <h2 className="sr">Work</h2>
          <Project id="nyc" title="Every NYC funding record names a source, but 82% of the money has no program name"
            line="The money isn’t missing, but you often can’t trace it to a program."
            visual={picture(SHOTS.nyc)} link={["NYC-Funding-Strategic-Audit", "Code and slides"]}
            did="I took 97,000 public records from NYC Open Data, covering fiscal years 2009 to 2021. The program field is blank on 70% of them. I cleaned them in pandas, modeled a star schema in MySQL and built the report in Power BI. My slide deck recommends making the program name mandatory, using one naming standard and auditing data quality twice a year."
            limits="Some funding sources are specific, like the New York Immigrant Family Unity Project ($71.5M). Others only say “Local” or “Youth”. You can trace the money to a funding line, but often not to a program.">
            {picture(SHOTS.model)}
            <Numbers label="Funding by year" head={["Fiscal year", "Total ($M)", "No program name ($M)", "Share"]}
              rows={nyc.map((y) => [y.year, y.total.toFixed(1), y.blank.toFixed(1), `${Math.round((y.blank / y.total) * 100)}%`])} />
          </Project>

          <Project id="warehouse" title="My sales warehouse’s totals match the source exactly"
            line="Built in SQL Server and SSIS for the Data Pill program, December 2026."
            visual={picture(SHOTS.warehouse)} link={["Ecommerce-DWH-SSIS", "Code and documentation"]}
            did="I built the SSIS packages that move 9 source tables through staging into a star schema with 6 dimensions. Profiling logged 20 problems in the source, such as an order dated 2099 and a negative price, and none of them broke the load. The packages load incrementally and handle slowly changing dimensions of types 0, 1 and 2."
            second="What happens when the data changes"
            limits="When a customer moves or a product changes category, past sales keep the region and category they had at the time, so old reports don’t change." />

          <Project id="retail" title="The top 10% of customers bring in 61% of revenue"
            line="Before returns, at a UK online shop. The dashboard’s VIP group is wider: 30% of customers and 73% of revenue."
            visual={picture(SHOTS.retail)} link={["online-retail-analytics", "Code"]}
            did="The shop sold £8.91M to 4,338 customers over 13 months. I cut 541,909 invoice lines to 397,884 usable ones and kept returns separate. After building monthly cohorts and RFM segments in pandas (VIPs are scored on how recently, how often and how much they buy), I loaded the data into MySQL with SQLAlchemy and reported it in three Power BI pages. 2,150 customers hadn’t ordered for at least 52 days, and they had spent £1.8M between them, so I recommended a win-back campaign."
            limits="The data covers one retailer for barely one year, so the November peak could be a one-off. The monthly trend drops at the end because the data stops on December 9, 2011. After £0.6M of returns, the top tenth still brings in 60%. Another £1.8M of sales has no customer ID, so I left it out.">
            {picture(SHOTS.customers)}
            <Numbers label="Revenue share by customers" head={["Top customers", "Share of revenue"]} rows={[1, 5, 10, 20, 30, 40, 50, 75, 100].map((x) => [`${x}%`, `${retail[x]}%`])} />
          </Project>

          <Project id="games" title="Games scoring 8.5 or higher sold about three times as many copies"
            line="The link is modest (correlation 0.28) and doesn’t show that scores cause sales."
            visual={picture(SHOTS.games)} link={["Game-Market-Intelligence-Pipeline", "Code"]}
            did="I compared VGChartz sales and critic scores for console and PC releases from 1977 to 2018. I reduced 64,016 raw rows to 18,859 releases with recorded sales, loaded MySQL from Python and built a two-page Power BI report. Blockbusters alone don’t explain the gap. Switch to the median and it’s still nearly three times."
            limits="Only 4,123 releases have a score, and a big marketing budget could raise both score and sales. I left out 2019 and later, because those years have too little data to compare.">
            {picture(SHOTS.scores)}
            <Numbers label="Copies sold by score" head={["Critic score", "Average (M copies)", "Median (M copies)", "Releases"]}
              rows={games.map((g) => [g.band, g.mean.toFixed(2), g.median.toFixed(2), g.n.toLocaleString("en-US")])} />
          </Project>
        </section>

        <section id="skills" className="plain">
          <h2>Skills, and where I used them</h2>
          <div>
            <table className="matrix">
              <thead><tr><th scope="col"><span className="sr">Skill</span></th>{USED_IN.map(([k, s, full]) => <th key={k} scope="col" abbr={full}>{s}</th>)}</tr></thead>
              <tbody>
                {SKILLS.map(([name, used]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    {[...used].map((u, k) => <td key={USED_IN[k][0]} className={USED_IN[k][0]}>{u === "1" ? <><i /><span className="sr">Used</span></> : <span className="sr">Not used</span>}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="also">Also Excel, NumPy, Matplotlib, Seaborn and Git, and the basics of Tableau and AWS (S3, RDS, IAM).</p>
          </div>
        </section>

        <section id="background" className="plain">
          <h2>Background</h2>
          <div>
            {EXPERIENCE.map(([when, what, how]) => (
              <details key={what} className="row"><summary><strong>{what}</strong><span>{when}</span></summary><p>{how}</p></details>
            ))}
            <ul className="certs">{CERTS.map(([name, by]) => <li key={name}><strong>{name}</strong><span>{by}</span></li>)}</ul>
          </div>
        </section>

        <section id="practice" className="plain">
          <h2>Guided practice</h2>
          <div>
            <p>I built these by following Alex The Analyst’s courses.</p>
            <details className="row">
              <summary><strong>Tech layoffs</strong><span>MySQL</span></summary>
              <p>The first nine weeks of 2023 had 78% as many layoffs as all of 2022: 125,677 people up to March 6, against 160,661. I cleaned the data from 2,361 rows to 1,995.</p>
              <p className="links"><Ext href={`${GH}/Layoffs-Data-Cleaning-with-MySQL`}>Cleaning code</Ext><Ext href={`${GH}/EDA-on-Layoffs-Data-using-MySQL`}>Analysis code</Ext></p>
            </details>
            <details className="row">
              <summary><strong>Data jobs survey</strong><span>Power BI</span></summary>
              <p>Data scientists reported $94K, but only 25 of them answered. The 381 data analysts averaged $55K, and that figure rests on far more answers. The survey covers 630 data professionals.</p>
              <p className="links"><Ext href={`${GH}/Survey-Analyst-PowerBI`}>Report</Ext></p>
            </details>
          </div>
        </section>

        <section id="contact">
          <div>
            <h2>Hiring for a data or BI role?</h2>
            <p>I’m in Riyadh and speak Arabic and English.</p>
          </div>
          <div>
            <p className="big"><a href={`mailto:${EMAIL}`}>{EMAIL}</a><a href="tel:+966559768389">+966 55 976 8389</a></p>
            <p className="links"><Ext href={LINKEDIN}>LinkedIn</Ext><Ext href={GH}>GitHub</Ext><Ext href="/cv.pdf">CV (PDF)</Ext></p>
          </div>
        </section>
      </main>

      <dialog ref={dialog} aria-label={shot?.name} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        {shot && (
          <>
            <form method="dialog"><strong>{shot.name}</strong><button>Close</button></form>
            <p className="hint">Swipe sideways to see all of it.</p>
            <div className="scroll" tabIndex={0} role="region" aria-label={shot.name}><img src={`/${shot.src}-1280.webp`} width={shot.w} height={shot.h} alt={shot.alt} /></div>
          </>
        )}
      </dialog>
    </>
  );
}
