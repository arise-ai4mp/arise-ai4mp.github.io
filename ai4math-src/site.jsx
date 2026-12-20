/** @jsxImportSource @nodefu/hut */
/** @jsxRuntime automatic */
import { loadMembers, loadNews } from "./content.mjs";

const members = loadMembers();

export const base = "/ai4math/";
export const origin = "https://arise-ai4mp.github.io";
export const news = loadNews();
export const homeTitle = "AI4Math from ARiSE AI4MP";
export const homeDescription = "AI4Math explores how machine learning and formal reasoning can advance mathematical discovery.";
export const articlePath = article => base + "news/" + article.slug + "/";

function Arrow() {
  return <span className="arrow" aria-hidden="true" />;
}

function Link({ url, label, className = "profile-link" }) {
  return <a className={className} href={url}>{label}{" "}<Arrow /></a>;
}

function ArticleDate({ article }) {
  const label = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(article.date + "T00:00:00Z"));
  return <time className="affiliation d-block mb-2" datetime={article.date}>{label}</time>;
}

function Section({ id, className, children }) {
  return (
    <section className={className} id={id} aria-labelledby={id + "-title"}>
      <div className="container">{children}</div>
    </section>
  );
}

function Header() {
  const links = [["Research", base + "#research"], ["Team", base + "#team"], ["Publications", base + "#publications"], ["News", base + "news/"]];
  return (
    <header>
      <nav className="navbar navbar-expand-md" aria-label="Main navigation">
        <div className="container">
          <a className="navbar-brand d-flex align-items-center" href={base}><span className="brand-mark" aria-hidden="true">∴</span>AI4Math</a>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#site-nav" aria-controls="site-nav" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="site-nav">
            <ul className="navbar-nav ms-auto gap-md-3">
              {links.map(([label, href]) => <li className="nav-item" key={href}><a className="nav-link" href={href}>{label}</a></li>)}
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer py-4">
      <div className="container d-flex align-items-center justify-content-between gap-3">
        <span className="fw-bold">AI4Math</span>
        <Link url="https://github.com/arise-ai4mp" label="GitHub" className="" />
      </div>
    </footer>
  );
}

function Hero() {
  return (
    <section className="hero position-relative" aria-labelledby="hero-title">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-md-8 col-lg-7 hero-copy">
            <p className="eyebrow">AI for mathematics</p>
            <h1 id="hero-title">From conjecture to <span>proof.</span></h1>
            <p className="lead mt-4 mb-4">We explore how machine learning can help discover mathematical ideas and how formal reasoning can verify them.</p>
            <Link url="#team" label="Meet the team" className="btn btn-primary" />
          </div>
        </div>
      </div>
      <div className="art" aria-hidden="true"><canvas id="surface" /></div>
    </section>
  );
}

function Research() {
  const topics = [
    ["Machine learning", "Learning patterns that can guide mathematical search."],
    ["Mathematical discovery", "Exploring examples, structures, and conjectures."],
    ["Formal reasoning", "Expressing and checking mathematical proofs."]
  ];
  return (
    <Section id="research" className="research">
      <div className="row g-3 align-items-start">
        <h2 className="eyebrow col-lg-2" id="research-title">Research</h2>
        <dl className="col-lg-10">
          <div className="row g-3">
            {topics.map(([title, description]) => <div className="col-md-4" key={title}><dt>{title}</dt><dd>{description}</dd></div>)}
          </div>
        </dl>
      </div>
    </Section>
  );
}

function Team() {
  return (
    <Section id="team" className="section">
      <h2 className="mb-3" id="team-title">The team</h2>
      <p className="section-intro mb-4 mb-lg-5">Researchers in machine learning, mathematics, and formal reasoning.</p>
      <div className="row g-3 g-lg-4">
        {members.map(member => (
          <div className="col-md-4" key={member.name}>
            <article className="card member">
              <img className="portrait" src={base + "assets/" + member.portrait} alt={member.name} width={600} height={500} loading="lazy" />
              <div className="card-body">
                <h3 className="card-title">{member.name}</h3>
                <p className="affiliation">{member.affiliation}</p>
                <p className="card-text">{member.bio}</p>
                <a className="profile-link" href={member.profile} aria-label={member.name + "’s profile"}>Profile <Arrow /></a>
              </div>
            </article>
          </div>
        ))}
      </div>
    </Section>
  );
}

function NewsCard({ article, index }) {
  return (
    <article className={index ? "border-top pt-3 pb-4" : "pt-3 pb-4"} id={article.slug}>
      <ArticleDate article={article} />
      <h3 className="h5 news-headline mb-2"><a href={articlePath(article)}>{article.title}</a></h3>
      <p>{article.paragraphs[0]}</p>
      <div className="mt-3"><Link url={articlePath(article)} label="Read article" /></div>
    </article>
  );
}

function Updates() {
  return (
    <Section id="updates" className="section updates">
      <h2 className="mb-4 mb-lg-5" id="updates-title">Publications &amp; news</h2>
      <div className="row g-4 g-lg-5">
        <div className="col-md-6">
          <div className="feed" id="publications">
            <h3>Publications</h3>
            <p>Publications will be listed here.</p>
          </div>
        </div>
        <div className="col-md-6">
          <div className="feed" id="news">
            <h3>News</h3>
            {news.slice(0, 3).map((article, index) => <NewsCard key={article.slug} article={article} index={index} />)}
            <Link url={base + "news/"} label="All news" />
          </div>
        </div>
      </div>
    </Section>
  );
}

function NewsIndex() {
  return (
    <Section id="news" className="section">
      <h1 className="page-title mb-4" id="news-title">News</h1>
      <div className="feed reading-column">
        {news.map((article, index) => <NewsCard key={article.slug} article={article} index={index} />)}
      </div>
    </Section>
  );
}

function NewsArticle({ article }) {
  return (
    <Section id="article" className="section">
      <div className="reading-column">
        <nav className="mb-4" aria-label="Breadcrumb"><a href={base + "news/"}>All news</a></nav>
        <article aria-labelledby="article-title">
          <ArticleDate article={article} />
          <h1 className="page-title mb-4" id="article-title">{article.title}</h1>
          <div className="article-body">{article.paragraphs.map((p, index) => <p key={index}>{p}</p>)}</div>
          <div className="d-flex flex-wrap gap-3 mt-4">
            {article.links.map(({ url, label }, index) => <Link key={index} url={url} label={label} />)}
          </div>
        </article>
        <div className="border-top mt-5 pt-4"><Link url={base + "news/"} label="Back to news" /></div>
      </div>
    </Section>
  );
}

export function Page({ article, listing = false } = {}) {
  return (
    <>
      <a className="visually-hidden-focusable position-absolute start-0 top-0 z-3 bg-white p-3" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        {article ? <NewsArticle article={article} /> : listing ? <NewsIndex /> : <><Hero /><Research /><Team /><Updates /></>}
      </main>
      <Footer />
    </>
  );
}
