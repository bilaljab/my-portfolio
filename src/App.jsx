import { useRef, useState } from "react";
import { FundingChart, LayoffsChart, RevenueCurve, ScoreChart } from "./charts.jsx";
import "./style.css";

const GH = "https://github.com/bilaljab";
const LINKEDIN = "https://www.linkedin.com/in/bilal-jabasini";
const EMAIL = "bilal.jabasini@gmail.com";

const SHOTS = {
  nyc: [{ src: "nyc-model", w: 966, h: 717, name: "Star schema in Power BI", alt: "Data model with a funding transactions table linked to programs, agencies, organizations and locations" }],
  retail: [
    { src: "retail-exec", w: 1280, h: 720, name: "Executive summary", alt: "Power BI page with revenue, orders, monthly trend, country and segment charts" },
    { src: "retail-cust", w: 1280, h: 720, name: "Customer analysis", alt: "Power BI page with customer segments, a table of the highest-spending at-risk or lost customers, and a scatter chart of recency against spend" },
  ],
  games: [
    { src: "gaming-sum", w: 1280, h: 720, name: "Market summary", alt: "Power BI page with the yearly sales trend and a treemap of sales by genre" },
    { src: "gaming-det", w: 1280, h: 720, name: "Details", alt: "Power BI page with score against sales, a console by genre table and top publishers" },
  ],
};

/* Which project shows each skill. Order matches PROJECTS. */
const PROJECTS = [["Warehouse", "Sales warehouse"], ["NYC", "New York City funding"], ["Retail", "Online retail"], ["Games", "Game market"], ["Guided", "Guided practice"]];
const SKILLS = [
  ["SQL Server and T-SQL", "10000"],
  ["SSIS and incremental loads", "10000"],
  ["Star schema modeling", "11000"],
  ["Slowly changing dimensions", "10000"],
  ["Power BI and DAX", "01111"],
  ["Power Query", "00011"],
  ["Python and pandas", "01110"],
  ["MySQL", "01111"],
  ["Window functions", "01101"],
  ["CTEs", "00001"],
  ["Cohort and RFM analysis", "00100"],
];

const EXPERIENCE = [
  ["October 2026 to now", "Data Engineering Program, Data Pill", "In progress. Covers database management, data warehousing, SSIS and Python for data engineering."],
  ["April to June 2026", "Data Analyst Intern, HNG Internship", "Remote. Built Power BI dashboards on more than 15 million records. Designed star schema models with type 2 history that cut load time by about 35%, and measured a conversion rate of about 27% in SQL."],
  ["2017 to now", "Founder and operator, Billy Store", "An online PlayStation games store for customers in Saudi Arabia. I use its sales patterns to set prices and product range."],
  ["February 2026", "Job simulations with BCG X, Tata and Electronic Arts, Forage", "Short virtual programs covering campaign budgets in Excel, a retail report in Power BI and KPIs for a mobile game."],
  ["2020 to 2025", "BSc in Informatics Engineering", "International University for Science and Technology (IUST), Damascus."],
];

const CERTS = [
  ["CS50P: Programming with Python", "Harvard University"],
  ["Generative AI and AI Agents", "IBM and eYouth"],
  ["Generative AI for Data Analysis", "Microsoft, in progress"],
  ["McKinsey Forward", "McKinsey Academy, in progress"],
  ["Cloud Practitioner Essentials", "AWS Skill Builder"],
  ["IELTS Academic 7.0", "English, C1"],
];

function Ext({ href, children }) {
  return <a href={href} target="_blank" rel="noreferrer">{children}</a>;
}

function Shots({ shots, onOpen }) {
  return (
    <div className={`shots n${shots.length}`}>
      {shots.map((s) => (
        <a key={s.src} href={`/${s.src}-1280.webp`} aria-label={`Enlarge: ${s.name}`}
          onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); onOpen(s); }}>
          <img src={`/${s.src}-640.webp`} srcSet={`/${s.src}-640.webp 640w, /${s.src}-1280.webp ${s.w}w`}
            sizes={shots.length === 1 ? "(min-width: 900px) 760px, 92vw" : "(min-width: 600px) 46vw, 92vw"}
            width={s.w} height={s.h} alt={s.alt} loading="lazy" decoding="async" />
          <span aria-hidden="true">{s.name}</span>
        </a>
      ))}
    </div>
  );
}

function Notes({ did, second = "What the data can’t tell you", limits, children }) {
  return (
    <div className="notes">
      <h4>What I did</h4>
      <p>{did}</p>
      <h4>{second}</h4>
      <p>{limits}</p>
      {children && <p className="links">{children}</p>}
    </div>
  );
}

export default function App() {
  const dialog = useRef(null);
  const [shot, setShot] = useState(null);
  const open = (s) => { setShot(s); dialog.current.showModal(); };

  return (
    <>
      <a className="skip" href="#work">Skip to work</a>
      <header className="top">
        <a className="me" href="#top">Bilal Jabasini</a>
        <nav aria-label="Sections">
          <a href="#work">Work</a><a href="#skills">Skills</a><a href="#background">Background</a><a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <h1>I’m Bilal Jabasini, a data analyst. I build dashboards and the pipelines that feed them.</h1>
          <div className="intro">
            <p>At HNG I built Power BI dashboards on more than 15 million records and cut their load time by about 35%. Since then I’ve built a SQL Server warehouse loaded with SSIS.</p>
            <p>I’m in Riyadh, available immediately, and looking for data analyst or BI developer roles.</p>
            <p className="actions">
              <a className="button" href={`mailto:${EMAIL}`}>Email me</a>
              <Ext href="/cv.pdf">View CV (PDF)</Ext>
              <Ext href={GH}>GitHub</Ext>
              <Ext href={LINKEDIN}>LinkedIn</Ext>
            </p>
          </div>
          <figure>
            <figcaption><h2>82% of New York City Council’s discretionary funding has no program name on record</h2></figcaption>
            <FundingChart />
          </figure>
        </section>

        <section id="work">
          <h2 className="sr">Work</h2>

          <article>
            <h3>How I analyzed $4.99B of council funding</h3>
            <p className="lede">An independent project on 97,000 public records from NYC Open Data, covering fiscal years 2009 to 2021. The program field is blank on 70% of them.</p>
            <div className="split">
              <Shots shots={SHOTS.nyc} onOpen={open} />
              <Notes
                did="I cleaned the records in pandas, modeled them as a star schema in MySQL and built the report in Power BI. Then I wrote a slide deck that recommends making the program name mandatory, using one naming standard and auditing data quality twice a year."
                limits="A blank name doesn’t mean the money is missing. Every record names a funding source. Some sources are specific, like the New York Immigrant Family Unity Project ($71.5M), but others only say “Local” or “Youth”. You can trace the money to a funding line, but often not to a program.">
                <Ext href={`${GH}/NYC-Funding-Strategic-Audit`}>Code and slides on GitHub</Ext>
              </Notes>
            </div>
          </article>

          <article>
            <h3>A sales warehouse whose totals match the source exactly</h3>
            <p className="lede">An e-commerce warehouse in SQL Server, loaded with SSIS. I built it in December 2026 for the Data Pill data engineering program.</p>
            <div className="split">
              <ol className="flow">
                <li><strong>Source</strong><span>9 tables of sales data</span></li>
                <li><strong>Staging</strong><span>20 data quality issues logged</span></li>
                <li><strong>Star schema</strong><span>Sales facts and 6 dimensions</span></li>
                <li><strong>Checks</strong><span>33 of 33 passed</span></li>
              </ol>
              <Notes
                did="I built the SSIS packages that move the data from the source to the star schema. They load incrementally and handle slowly changing dimensions of types 0, 1 and 2."
                second="What happens when the data changes"
                limits="When a customer moves or a product changes category, past sales keep the region and category they had at the time, so old reports don’t change." />
            </div>
          </article>

          <article>
            <h3>A tenth of this shop’s customers bring in 61% of its revenue</h3>
            <p className="lede">This UK online retailer sold £8.91M to 4,338 customers over 13 months. Half of those customers had gone quiet: 1,084 hadn’t ordered for at least 143 days, and another 1,066 for 52 to 142 days. They had spent £1.8M between them, so I recommended a win-back campaign.</p>
            <div className="split">
              <figure><RevenueCurve /></figure>
              <Notes
                did="I cut 541,909 invoice lines to 397,884 usable ones and kept returns separate. After building monthly cohorts and RFM segments in pandas, I loaded the data into MySQL with SQLAlchemy and reported it in three Power BI pages."
                limits="The data covers one retailer for barely one year, so the November peak could be a one-off. Revenue is before £0.6M of returns. After returns, the top tenth still brings in 60%. Another £1.8M of sales has no customer ID, so I left it out.">
                <Ext href={`${GH}/online-retail-analytics`}>Code on GitHub</Ext>
              </Notes>
            </div>
            <Shots shots={SHOTS.retail} onOpen={open} />
            <p className="aside">The monthly trend drops at the end because the data stops on December 9, 2011.</p>
          </article>

          <article>
            <h3>Games scoring 8.5 or higher sold about three times as many copies</h3>
            <p className="lede">I compared VGChartz sales and critic scores for console and PC releases from 1977 to 2018. Blockbusters alone don’t explain the gap. Switch to the median and it’s still nearly three times.</p>
            <div className="split">
              <figure><ScoreChart /></figure>
              <Notes
                did="I reduced 64,016 raw rows to 18,859 releases with recorded sales. That leaves out 2019 and later, because those years have too little data to compare. Then I loaded MySQL from Python and built a two-page Power BI report."
                limits="It doesn’t show whether the score caused the sales. The link is modest (correlation 0.28), only 4,123 releases have a score, and a big marketing budget could raise both.">
                <Ext href={`${GH}/Game-Market-Intelligence-Pipeline`}>Code on GitHub</Ext>
              </Notes>
            </div>
            <Shots shots={SHOTS.games} onOpen={open} />
          </article>
        </section>

        <section id="skills" className="columns-2">
          <div>
            <h2>Skills, and where I used them</h2>
            <p>I also work in Excel (pivot tables, advanced formulas), NumPy, Matplotlib, Seaborn and Git, and know the basics of Tableau and AWS (S3, RDS, IAM).</p>
          </div>
          <table className="matrix">
            <thead><tr><th scope="col"><span className="sr">Skill</span></th>{PROJECTS.map(([s, full]) => <th key={s} scope="col" abbr={full}>{s}</th>)}</tr></thead>
            <tbody>
              {SKILLS.map(([name, used]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  {[...used].map((u, k) => <td key={PROJECTS[k][0]}>{u === "1" ? <><i /><span className="sr">Used</span></> : <span className="sr">Not used</span>}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="background" className="columns-2">
          <h2>Background</h2>
          <div>
            <ol className="jobs">
              {EXPERIENCE.map(([when, what, how]) => (
                <li key={what}><span className="when">{when}</span><div><h3>{what}</h3><p>{how}</p></div></li>
              ))}
            </ol>
            <h3 className="sub">Certificates and courses</h3>
            <ul className="certs">{CERTS.map(([name, by]) => <li key={name}><strong>{name}</strong><span>{by}</span></li>)}</ul>
          </div>
        </section>

        <section id="practice" className="columns-2">
          <div>
            <h2>Guided practice</h2>
            <p>I built these two projects by following Alex The Analyst’s courses.</p>
          </div>
          <div className="pair">
            <div>
              <h3>The first nine weeks of 2023 had 78% as many layoffs as all of 2022</h3>
              <figure><LayoffsChart /></figure>
              <p>I cleaned and analyzed the data in MySQL, going from 2,361 rows to 1,995.</p>
              <p className="links">
                <Ext href={`${GH}/Layoffs-Data-Cleaning-with-MySQL`}>Cleaning code</Ext>
                <Ext href={`${GH}/EDA-on-Layoffs-Data-using-MySQL`}>Analysis code</Ext>
              </p>
            </div>
            <div>
              <h3>Data scientists reported $94K, but only 25 of them answered</h3>
              <p>This Power BI report covers a survey of 630 data professionals. The 381 data analysts averaged $55K, and that figure rests on far more answers.</p>
              <p className="links"><Ext href={`${GH}/Survey-Analyst-PowerBI`}>Report on GitHub</Ext></p>
            </div>
          </div>
        </section>

        <section id="contact">
          <img src="/bilal.webp" width="480" height="480" alt="Bilal Jabasini" loading="lazy" />
          <div>
            <h2>Hiring for a data or BI role?</h2>
            <p>I’m based in Riyadh and speak Arabic and English.</p>
            <p className="big"><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
            <p className="big"><a href="tel:+966559768389">+966 55 976 8389</a></p>
            <p className="links"><Ext href={LINKEDIN}>LinkedIn</Ext><Ext href={GH}>GitHub</Ext><Ext href="/cv.pdf">CV (PDF)</Ext></p>
          </div>
        </section>
      </main>

      <footer>
        <p>© 2026 Bilal Jabasini. The charts are drawn from the data in the linked repositories.</p>
      </footer>

      <dialog ref={dialog} aria-label={shot?.name} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        {shot && (
          <>
            <form method="dialog"><strong>{shot.name}</strong><button>Close</button></form>
            <div className="scroll"><img src={`/${shot.src}-1280.webp`} width={shot.w} height={shot.h} alt={shot.alt} /></div>
          </>
        )}
      </dialog>
    </>
  );
}
