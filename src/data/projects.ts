// Project case studies. "Client" projects are websites developed at Elif Consultancy & Services.
// "Independent" projects were created from scratch to practise and demonstrate skills.

export type Snippet = { title: string; lang: 'csharp' | 'sql' | 'ts' | 'js' | 'python'; file: string; code: string };
export type Project = {
  slug: string;
  title: string;
  kind: 'Client project' | 'Independent project';
  tagline: string;
  origin: string;
  problem: string;
  approach: string[];
  features: string[];
  architecture: string[];
  stack: string[];
  snippets: Snippet[];
  testing: string[];
  deliverables: string[];
  limitations: string[];
  images: { src: string; alt: string }[];
  live?: string;
  repo: string;
  facts: { label: string; value: string }[];
};

const GH = 'https://github.com/Rohithmohan123';
const PAGES = 'https://rohithmohan123.github.io';

export const projects: Project[] = [
  {
    slug: 'asides-interior-design-web-app',
    title: 'ASIDES.in – Interior Design Web Application',
    kind: 'Client project',
    tagline: 'Single-page interior design site with project categories, listings, detail pages, enquiries and a CMS-style admin area.',
    origin: 'Client project: interior design single-page web application I developed at Elif Consultancy & Services.',
    problem: 'An interior design studio needed a fast portfolio site that shows its work by category, lets visitors send enquiries, and lets staff manage projects without touching code.',
    approach: [
      'Single-page app with routes for home, projects, project detail, services, contact and admin.',
      'REST API with validation and a relational database (categories → projects, enquiries).',
      'CMS-oriented admin: sign-in, project and category CRUD, image library, enquiry inbox with status tracking.',
      'Static live demo: the same app runs on GitHub Pages using an in-browser version of the API.'
    ],
    features: ['Responsive interface and photo-led design', 'Category filter, search and sort', 'Project detail pages with gallery', 'Enquiry form with validation', 'Admin CMS with authentication', 'Database schema with foreign keys and indexes'],
    architecture: ['TypeScript SPA (Angular)', 'REST API (Node.js / Express)', 'SQLite database', 'Static demo build for GitHub Pages'],
    stack: ['TypeScript', 'Angular', 'HTML5', 'CSS3', 'Node.js', 'Express', 'SQLite', 'REST', 'Playwright'],
    snippets: [
      {
        title: 'Server-side validation and REST status codes', lang: 'js', file: 'backend/src/app.js (condensed)',
        code: `function saveProject(req, res, id) {
  const { value, errors } = validateProject(req.body);
  if (hasErrors(errors)) return res.status(422).json({ error: 'Validation failed', fields: errors });
  if (!db.prepare('SELECT 1 FROM categories WHERE id = ?').get(value.category_id)) {
    return res.status(422).json({ error: 'Validation failed', fields: { category_id: 'Category does not exist.' } });
  }
  const clash = db.prepare('SELECT id FROM projects WHERE slug = ?').get(value.slug);
  if (clash && clash.id !== id) return res.status(409).json({ error: 'Validation failed', fields: { slug: 'Another project already uses this slug.' } });
  // … INSERT (201 Created) or UPDATE (404 when the id does not exist)
}`
      }
    ],
    testing: ['API tests for public and admin endpoints', 'Frontend unit tests', 'End-to-end browser test covering browsing, enquiry and admin CRUD'],
    deliverables: ['Responsive SPA', 'REST API and database', 'Admin CMS', 'Live demo'],
    limitations: ['Live demo resets on reload (no server on GitHub Pages)', 'Photos from Unsplash'],
    images: [
      { src: '/images/asides-interior-design-web-application/home.jpg', alt: 'ASIDES home page' },
      { src: '/images/asides-interior-design-web-application/spaces.jpg', alt: 'ASIDES spaces by category' },
      { src: '/images/asides-interior-design-web-application/featured.jpg', alt: 'ASIDES featured projects' }
    ],
    live: `${PAGES}/asides-interior-design-web-application/`,
    repo: `${GH}/asides-interior-design-web-application`,
    facts: [{ label: 'Type', value: 'SPA + API + CMS' }, { label: 'Pages', value: '6 public + admin' }, { label: 'Live demo', value: 'Yes' }, { label: 'Tests', value: 'API, unit, E2E' }]
  },

  {
    slug: 'gomato-travel-booking-website',
    title: 'Gomato Travel – Travel Booking Website',
    kind: 'Client project',
    tagline: 'Travel booking front end with destination listings, search, filters, package details and a booking enquiry flow.',
    origin: 'Client project: website I developed at Elif Consultancy & Services.',
    problem: 'A travel agency needed a fast, mobile-friendly site where visitors can find a package, compare options and send a booking enquiry without calling.',
    approach: [
      'Plain HTML, CSS and JavaScript (ES modules) with hash routing, so it hosts anywhere.',
      'Search and filter logic kept in a separate, unit-tested module.',
      'Booking form with live, itemised price estimate and client-side validation.',
      'Inline SVG icon set and responsive navigation.'
    ],
    features: ['Destination listings with photos', 'Search by place, month and region; trip-type and price filters; sorting', 'Package detail pages with itinerary and tiers', 'Booking enquiry with validation and price estimate', 'Responsive navigation and SVG icons'],
    architecture: ['index.html shell', 'js/data.js (catalogue)', 'js/logic.js (search, filters, pricing)', 'js/app.js (views and routing)', 'css/styles.css'],
    stack: ['HTML5', 'CSS3', 'JavaScript (ES modules)', 'SVG icons', 'Node test runner', 'Playwright'],
    snippets: [
      {
        title: 'Itemised price estimate (unit-tested)', lang: 'js', file: 'js/logic.js',
        code: `export function estimatePrice(destination, { adults = 1, children = 0, tier = 'standard', startDate = '' } = {}) {
  const t = PACKAGE_TIERS.find((x) => x.id === tier) ?? PACKAGE_TIERS[0];
  const perAdult = destination.priceFrom * t.multiplier;
  const lines = [{ label: \`\${adults} adult\${adults === 1 ? '' : 's'} × \${formatINR(perAdult)}\`, amount: adults * perAdult }];
  if (children > 0) lines.push({ label: \`\${children} child\${children === 1 ? '' : 'ren'} × \${formatINR(perAdult * CHILD_RATE)}\`, amount: children * perAdult * CHILD_RATE });
  if (adults === 1 && children === 0) lines.push({ label: 'Single room supplement (30%)', amount: perAdult * SINGLE_ROOM_SUPPLEMENT });
  const base = lines.reduce((s, l) => s + l.amount, 0);
  if (isPeakDate(startDate)) lines.push({ label: 'Peak season surcharge (12%)', amount: base * PEAK_SURCHARGE });
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  lines.push({ label: 'GST (5%)', amount: subtotal * GST_RATE });
  const rounded = lines.map((l) => ({ ...l, amount: Math.round(l.amount) }));
  return { lines: rounded, total: rounded.reduce((s, l) => s + l.amount, 0), tier: t };
}`
      }
    ],
    testing: ['Unit tests for search, filters and price estimation', 'Browser test of the full search → detail → enquiry journey, including mobile'],
    deliverables: ['Responsive website', 'Booking enquiry flow', 'Live site on GitHub Pages'],
    limitations: ['No payment or booking provider connected in the live demo'],
    images: [
      { src: '/images/gomato-travel-booking-website/home.jpg', alt: 'Gomato home page' },
      { src: '/images/gomato-travel-booking-website/destination.jpg', alt: 'Gomato destination detail' },
      { src: '/images/gomato-travel-booking-website/booking.jpg', alt: 'Gomato booking form' }
    ],
    live: `${PAGES}/gomato-travel-booking-website/`,
    repo: `${GH}/gomato-travel-booking-website`,
    facts: [{ label: 'Type', value: 'Static website' }, { label: 'Destinations', value: '12' }, { label: 'Live site', value: 'Yes' }, { label: 'Tests', value: 'Unit + E2E' }]
  },

  {
    slug: 'snapcart-food-grocery-website',
    title: 'Snapcart – Food & Grocery Website',
    kind: 'Client project',
    tagline: 'Online grocery store with a product catalogue, categories, search and filters, cart with quantities, coupon and checkout.',
    origin: 'Client project: website I developed at Elif Consultancy & Services.',
    problem: 'A local grocery business needed an easy online catalogue where customers can find products quickly, manage a cart and place an order for a delivery slot.',
    approach: [
      'Cart logic written as pure, unit-tested functions (totals, savings, coupon, delivery fee).',
      'Cart drawer and quantity steppers with stock limits; cart saved in the browser.',
      'Checkout with address, delivery slot and payment-on-delivery choice, fully validated.'
    ],
    features: ['Product catalogue with photos', 'Categories, search, filters and sorting', 'Shopping cart with quantity management', 'Coupon and free-delivery threshold', 'Checkout demonstration with validation', 'Responsive layout'],
    architecture: ['index.html shell', 'js/data.js (catalogue)', 'js/cart.js (pure cart logic)', 'js/app.js (views)', 'css/styles.css'],
    stack: ['HTML5', 'CSS3', 'JavaScript (ES modules)', 'localStorage', 'Node test runner', 'Playwright'],
    snippets: [
      {
        title: 'Pure, testable cart totals', lang: 'js', file: 'js/cart.js (condensed)',
        code: `export function totals(cart, catalogue) {
  const byId = new Map(catalogue.map((p) => [p.id, p]));
  const lines = Object.entries(cart.items)
    .map(([id, qty]) => ({ product: byId.get(id), qty }))
    .filter((l) => l.product)
    .map((l) => ({ ...l, lineTotal: l.product.price * l.qty }));
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const coupon = cart.coupon ? COUPONS[cart.coupon] : null;
  const couponValid = Boolean(coupon && subtotal >= coupon.min);
  const discount = couponValid ? Math.round(subtotal * coupon.value / 100) : 0;
  const delivery = subtotal === 0 || subtotal - discount >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;
  return { lines, subtotal, discount, delivery, total: subtotal - discount + delivery, couponValid };
}`
      }
    ],
    testing: ['Unit tests for cart maths, coupon rules, stock limits', 'Browser test of browse → cart → checkout → order, including mobile'],
    deliverables: ['Responsive store front', 'Cart and checkout', 'Live site on GitHub Pages'],
    limitations: ['No payment or delivery provider connected in the live demo'],
    images: [
      { src: '/images/snapcart-food-grocery-website/home.jpg', alt: 'Snapcart home page' },
      { src: '/images/snapcart-food-grocery-website/products.jpg', alt: 'Snapcart product grid' },
      { src: '/images/snapcart-food-grocery-website/cart.jpg', alt: 'Snapcart cart drawer' }
    ],
    live: `${PAGES}/snapcart-food-grocery-website/`,
    repo: `${GH}/snapcart-food-grocery-website`,
    facts: [{ label: 'Type', value: 'Static web store' }, { label: 'Products', value: '40' }, { label: 'Live site', value: 'Yes' }, { label: 'Tests', value: 'Unit + E2E' }]
  },

  {
    slug: 'employee-management-api',
    title: 'Employee Management API',
    kind: 'Independent project',
    tagline: 'REST API for departments, employees and project assignments, built with ASP.NET Core 8, Entity Framework Core and SQL Server.',
    origin: 'Independent learning project, not previous employment work.',
    problem: 'HR teams need a reliable back end to keep employee, department and project data consistent: no duplicate staff records, no orphaned assignments, and clear errors when a request breaks a business rule.',
    approach: [
      'Designed the relational model first: departments → employees (one-to-many), a self-referencing manager relationship, and a many-to-many employee ↔ project join entity with role and allocation.',
      'Implemented it with EF Core: Fluent API configuration, unique indexes, check constraints, restricted and cascading deletes, seed data and migrations.',
      'Kept controllers thin; business rules live in services that throw typed exceptions (not found, conflict, business rule).',
      'Added a global exception handler that maps every error to an RFC 7807 problem-details response.',
      'Covered the API with xUnit integration tests over HTTP and a Postman collection that CI runs against SQL Server.'
    ],
    features: [
      'CRUD for employees and departments; project assignment and removal',
      'Search, filters, sorting and paging on the employee list',
      'Validation: data annotations plus IValidatableObject for cross-field rules (400 with field errors)',
      'Business rules: unique email (409), department/manager must exist (422), allocation ≤ 100% (422), managers with reports and non-empty departments cannot be deleted (409)',
      'Swagger UI, /health endpoint with a database check, JSON enums as strings'
    ],
    architecture: ['Controllers (HTTP, status codes)', 'DTOs with validation attributes', 'Services (business rules)', 'AppDbContext (EF Core Fluent API)', 'SQL Server', 'GlobalExceptionHandler → problem details'],
    stack: ['C# 12', '.NET 8', 'ASP.NET Core Web API', 'Entity Framework Core 8', 'SQL Server', 'xUnit', 'Postman / Newman', 'Swagger', 'GitHub Actions'],
    snippets: [
      {
        title: 'Business rules in the service layer', lang: 'csharp', file: 'Services/EmployeeService.cs',
        code: `public async Task<EmployeeDto> AssignAsync(int id, AssignmentRequest r, CancellationToken ct)
{
    if (!await db.Employees.AnyAsync(e => e.Id == id, ct)) throw new NotFoundException("Employee", id);
    if (!await db.Projects.AnyAsync(p => p.Id == r.ProjectId, ct))
        throw new BusinessRuleException($"Project {r.ProjectId} does not exist.");
    if (await db.ProjectAssignments.AnyAsync(a => a.EmployeeId == id && a.ProjectId == r.ProjectId, ct))
        throw new ConflictException("The employee is already assigned to this project.");

    var allocated = await db.ProjectAssignments.Where(a => a.EmployeeId == id)
        .SumAsync(a => (int?)a.AllocationPercent, ct) ?? 0;
    if (allocated + r.AllocationPercent > 100)
        throw new BusinessRuleException($"Total allocation would be {allocated + r.AllocationPercent}%. The maximum is 100%.");

    db.ProjectAssignments.Add(new ProjectAssignment
        { EmployeeId = id, ProjectId = r.ProjectId, Role = r.Role.Trim(), AllocationPercent = r.AllocationPercent });
    await db.SaveChangesAsync(ct);
    return await GetAsync(id, ct);
}`
      },
      {
        title: 'Relationships and constraints with the Fluent API', lang: 'csharp', file: 'Data/AppDbContext.cs (condensed)',
        code: `b.Entity<Employee>(e =>
{
    e.Property(x => x.MonthlySalary).HasPrecision(10, 2);
    e.Property(x => x.Status).HasConversion<string>().HasMaxLength(12);
    e.HasIndex(x => x.Email).IsUnique();

    e.HasOne(x => x.Department).WithMany(d => d.Employees)
     .HasForeignKey(x => x.DepartmentId).OnDelete(DeleteBehavior.Restrict);
    e.HasOne(x => x.Manager).WithMany(m => m.DirectReports)
     .HasForeignKey(x => x.ManagerId).OnDelete(DeleteBehavior.Restrict);
    e.ToTable(t => t.HasCheckConstraint("CK_Employees_NotOwnManager", "[ManagerId] IS NULL OR [ManagerId] <> [Id]"));
});

b.Entity<ProjectAssignment>(e =>
{
    e.HasKey(x => new { x.EmployeeId, x.ProjectId });          // many-to-many join entity
    e.ToTable(t => t.HasCheckConstraint("CK_ProjectAssignments_Allocation", "[AllocationPercent] BETWEEN 1 AND 100"));
});`
      },
      {
        title: 'Consistent errors with problem details', lang: 'csharp', file: 'Errors/GlobalExceptionHandler.cs (condensed)',
        code: `var (status, title, detail) = exception switch
{
    AppException app => (app.StatusCode, app.Title, app.Message),
    DbUpdateException => (409, "Database conflict", "The change conflicts with existing data."),
    _ => (500, "Unexpected error", "An unexpected error occurred. Please try again later.")
};
if (status >= 500) logger.LogError(exception, "Unhandled exception for {Method} {Path}", http.Request.Method, http.Request.Path);

http.Response.StatusCode = status;
return await problems.TryWriteAsync(new ProblemDetailsContext
{
    HttpContext = http,
    ProblemDetails = new ProblemDetails { Status = status, Title = title, Detail = detail, Instance = http.Request.Path }
});`
      }
    ],
    testing: [
      'xUnit integration tests start the real API with WebApplicationFactory and an in-memory SQLite database',
      'Tests cover paging, filters, 404 problem details, create → update → delete, validation (400), duplicate email (409), unknown department (422), delete rules and assignment rules',
      'Postman collection with 18 requests and assertions; CI runs it with Newman against the API on SQL Server 2022 after EF Core migrations are applied'
    ],
    deliverables: ['Source code with layered structure', 'EF Core migrations and seed data', 'Postman collection', 'Setup guide (Docker SQL Server, user secrets)', 'CI pipeline'],
    limitations: ['No authentication yet (JWT and role policies are the next step)', 'Demonstration data only'],
    images: [],
    repo: `${GH}/employee-management-api-dotnet`,
    facts: [{ label: 'Type', value: 'REST API' }, { label: 'Endpoints', value: '13' }, { label: 'Entities', value: '4' }, { label: 'Postman tests', value: '18 requests' }]
  },

  {
    slug: 'sql-server-hr-database',
    title: 'SQL Server HR Database',
    kind: 'Independent project',
    tagline: 'Normalised HR database with keys, constraints, joins, views, stored procedures, documented queries and automated tests.',
    origin: 'Independent learning project, not previous employment work.',
    problem: 'Show that I can design a relational database properly and write production-style T-SQL: data that cannot become inconsistent, reusable read models, and procedures that enforce business rules safely.',
    approach: [
      'Modelled seven tables (departments, job titles with salary bands, employees with a self-referencing manager, projects, assignments, salary history, leave requests).',
      'Enforced integrity in the database: primary and foreign keys, unique and check constraints, cascade rules and supporting indexes.',
      'Built views for the employee directory, department headcount and project staffing.',
      'Wrote stored procedures for CRUD and business rules with THROW errors, transactions and savepoints.',
      'Documented ten example queries and wrote a 13-check test script that CI runs on SQL Server 2022.'
    ],
    features: [
      'Re-runnable scripts: schema, seed data, views, procedures, queries',
      'Joins: inner, left (anti-join), self-join; GROUP BY / HAVING; window functions; recursive CTE (org chart)',
      'Paged search with OFFSET/FETCH and COUNT(*) OVER () total',
      'Salary changes and deletes run all-or-nothing; leave can only be decided by the employee’s manager'
    ],
    architecture: ['01_schema.sql', '02_seed.sql', '03_views.sql', '04_procedures.sql', '05_queries.sql', 'tests/run_tests.sql'],
    stack: ['SQL Server 2022', 'T-SQL', 'sqlcmd', 'GitHub Actions (SQL Server container)'],
    snippets: [
      {
        title: 'Salary change in a transaction (savepoint-safe)', lang: 'sql', file: 'sql/04_procedures.sql',
        code: `IF @NewSalary NOT BETWEEN @Min AND @Max THROW 50003, 'Salary is outside the band for this job title.', 1;

DECLARE @outer INT = @@TRANCOUNT;
BEGIN TRY
    IF @outer = 0 BEGIN TRANSACTION; ELSE SAVE TRANSACTION SalaryChange;
    UPDATE dbo.Employees SET MonthlySalary = @NewSalary, UpdatedAt = SYSUTCDATETIME() WHERE EmployeeId = @EmployeeId;
    INSERT INTO dbo.SalaryHistory (EmployeeId, OldSalary, NewSalary, EffectiveDate, Reason)
    VALUES (@EmployeeId, @Old, @NewSalary, @EffectiveDate, @Reason);
    IF @outer = 0 COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() = -1 ROLLBACK TRANSACTION;
    ELSE IF XACT_STATE() = 1 BEGIN IF @outer = 0 ROLLBACK TRANSACTION; ELSE ROLLBACK TRANSACTION SalaryChange; END;
    THROW;
END CATCH;`
      },
      {
        title: 'Recursive CTE: reporting chain', lang: 'sql', file: 'sql/05_queries.sql',
        code: `WITH OrgChart AS
(
    SELECT EmployeeId, ManagerId, CAST(CONCAT(FirstName, ' ', LastName) AS NVARCHAR(400)) AS Path, 0 AS Level
    FROM dbo.Employees
    WHERE EmployeeId = 1000
    UNION ALL
    SELECT e.EmployeeId, e.ManagerId, CAST(CONCAT(o.Path, N' > ', e.FirstName, N' ', e.LastName) AS NVARCHAR(400)), o.Level + 1
    FROM dbo.Employees AS e
    JOIN OrgChart AS o ON e.ManagerId = o.EmployeeId
)
SELECT EmployeeId, Level, Path FROM OrgChart ORDER BY Level, Path;`
      },
      {
        title: 'View with a self-join', lang: 'sql', file: 'sql/03_views.sql (condensed)',
        code: `CREATE OR ALTER VIEW dbo.vw_EmployeeDirectory
AS
SELECT e.EmployeeId,
       CONCAT(e.FirstName, N' ', e.LastName)  AS FullName,
       d.Name                                AS Department,
       j.Title                               AS JobTitle,
       CONCAT(m.FirstName, N' ', m.LastName) AS ManagerName,
       e.MonthlySalary, e.Status
FROM dbo.Employees      AS e
JOIN dbo.Departments    AS d ON d.DepartmentId = e.DepartmentId
JOIN dbo.JobTitles      AS j ON j.JobTitleId   = e.JobTitleId
LEFT JOIN dbo.Employees AS m ON m.EmployeeId   = e.ManagerId;`
      }
    ],
    testing: [
      'tests/run_tests.sql: 13 checks (create, duplicate email, salary band, check constraints, update, salary history, delete rules, leave approval, cascades, views, paging); everything is rolled back afterwards',
      'GitHub Actions starts SQL Server 2022, runs every script and the tests, then runs the build a second time to prove the scripts are re-runnable'
    ],
    deliverables: ['Schema and seed scripts', 'Views and stored procedures', 'Documented example queries', 'ER diagram', 'Automated tests and CI'],
    limitations: ['Learning project: no auditing triggers, temporal tables or row-level security'],
    images: [{ src: '/images/sql/er-diagram.svg', alt: 'Entity relationship diagram of the HR database' }],
    repo: `${GH}/sql-server-hr-database-demo`,
    facts: [{ label: 'Tables', value: '7' }, { label: 'Views', value: '3' }, { label: 'Procedures', value: '8' }, { label: 'Test checks', value: '13' }]
  },

  {
    slug: 'uae-seo-audit-toolkit',
    title: 'UAE SEO Audit Toolkit',
    kind: 'Independent project',
    tagline: 'Command-line SEO audit for UAE business websites: bilingual English/Arabic readiness, structured data and crawl files, with a scored report and a fix-first list.',
    origin: 'Independent project. I audited two UAE sites I built at Elif Consultancy & Services (Gomakto and Asides) on 10 Dec 2026, found real gaps, and turned the checklist into a repeatable tool.',
    problem: 'Small UAE businesses often launch without a page title, description, heading, structured data, sitemap or Arabic version, and nobody can say how much that matters. I wanted a measurable score and a ranked list of fixes instead of opinions.',
    approach: [
      'Measured the two live sites in a real browser: head tags, headings, image alt text, JSON-LD, robots.txt and sitemap.xml.',
      'Wrote 15 weighted checks (on-page, indexing, mobile, international, social, structured data, crawling). Each check returns the finding, the fix and a UAE-specific note, for example why Open Graph matters for WhatsApp sharing.',
      'Built a zero-dependency parser, scoring engine, and HTML / Markdown / JSON reports; the CLI audits a live URL or a saved file.',
      'Built a proposed fixed version of the Gomakto page and re-scored it to show the change in numbers.',
      'Tests caught a real bug in my own CLI (a --url value was read as the page to fetch), which I fixed.'
    ],
    features: ['15 weighted checks and a 0-100 score with grade', 'English/Arabic readiness: hreflang pair, lang and dir', 'JSON-LD validation (LocalBusiness, TravelAgency, TouristTrip and similar)', 'robots.txt and sitemap.xml checks', '"Fix first" list ranked by impact', 'HTML, Markdown and JSON reports; --no-arabic option for English-only sites'],
    architecture: ['parse.js: tolerant HTML reader', 'checks.js: weighted rules', 'audit.js: file or live URL runner', 'report.js: output formats', 'bin/cli.js: command line'],
    stack: ['Node.js 22', 'JavaScript (ES modules)', 'node:test', 'JSON-LD / schema.org', 'hreflang'],
    snippets: [
      {
        title: 'A check returns finding, fix and UAE context', lang: 'js', file: 'src/checks.js (condensed)',
        code: `if (!t) add('title', 'On-page', 12, 'fail', 'No <title> tag.', 'Add a unique title: primary keyword + location + brand.');
else if (t.length < 30)
  add('title', 'On-page', 12, 'warn',
    'Title is only ' + t.length + ' characters ("' + t + '"). It wastes the strongest ranking signal on the page.',
    'Rewrite as "<service> in <emirate> | <brand>" (30-60 characters).',
    'UAE searchers add the emirate or area ("Dubai", "Abu Dhabi", "JLT"); include it.');

export function score(checks) {
  const total = checks.reduce((s, x) => s + x.weight, 0);
  const got = checks.reduce((s, x) => s + (x.status === 'pass' ? x.weight : x.status === 'warn' ? x.weight / 2 : 0), 0);
  return Math.round((got / total) * 100);
}`
      }
    ],
    testing: ['6 automated tests with node:test: parser, the Gomakto baseline, the Asides baseline, the fixed page, noindex and invalid JSON-LD, and the English-only option', 'Fixtures are reconstructed from the values measured on 10 Dec 2026 (same tags, headings and image/alt counts)', 'Cross-checked against project 2: both its pages score 100/100'],
    deliverables: ['CLI and library', 'Example reports for Gomakto (before, proposed after) and Asides', 'README with the audit findings, what I changed and what I do not claim'],
    limitations: ['Reads server HTML only; it does not run JavaScript', 'No page-speed, backlink or ranking data', 'The proposed Gomakto fix has not been deployed, so there is no traffic result to report'],
    images: [],
    repo: `${GH}/rohith-mohan-software-engineering-portfolio/tree/main/uae-seo-projects/uae-seo-audit-toolkit`,
    facts: [{ label: 'Gomakto score', value: '28 → 100 (proposed)' }, { label: 'Asides score', value: '69 / 100' }, { label: 'Checks', value: '15' }, { label: 'Tests', value: '6' }]
  },

  {
    slug: 'dubai-bilingual-seo-landing',
    title: 'Dubai Bilingual SEO Landing (English + Arabic)',
    kind: 'Independent project',
    tagline: 'Static generator that builds search-ready English and Arabic (RTL) landing pages for a UAE tourism business from one content file.',
    origin: 'Independent project with a demo brand and placeholder data. It applies the fixes from my audit of the live travel site, which scored 28/100.',
    problem: 'Most UAE small-business sites are English-only and miss the basics. Keeping two language versions consistent by hand is where SEO fixes drift apart, so I generated both from one source.',
    approach: [
      'One content/site.json holds the brand, tours, FAQ and both languages.',
      'A renderer writes /en/ and /ar/ pages with reciprocal hreflang (en, ar, x-default), self-referencing canonicals and en_AE / ar_AE locale tags.',
      'Added TravelAgency, TouristTrip (priced in AED) and FAQPage JSON-LD in each language.',
      'Generated sitemap.xml with language alternates, robots.txt with the sitemap line, an Open Graph image and a prefilled WhatsApp booking link in each language.',
      'Kept pages tiny: no JavaScript, no image requests, inline SVG with accessible labels.'
    ],
    features: ['English and Arabic (RTL) pages from one source', 'Reciprocal hreflang with x-default', 'JSON-LD: TravelAgency, TouristTrip, FAQPage', 'Sitemap with alternates and robots.txt', 'Open Graph + 1200x630 share image', 'WhatsApp call to action in the visitor language', 'About 7 KB English and 9 KB Arabic page weight'],
    architecture: ['content/site.json (all copy)', 'src/render.mjs (template, JSON-LD, sitemap, robots)', 'src/build.mjs (writes dist/)', 'test/site.test.js'],
    stack: ['Node.js 22', 'JavaScript (ES modules)', 'HTML5 / CSS3', 'schema.org JSON-LD', 'hreflang', 'RTL layout', 'node:test'],
    snippets: [
      {
        title: 'Same alternates on both languages, plus structured data', lang: 'js', file: 'src/render.mjs (condensed)',
        code: `const alternates = [['en', site.origin + '/en/'], ['ar', site.origin + '/ar/'], ['x-default', site.origin + '/en/']];
// ...inside the page head:
alternates.map(([l, h]) => '<link rel="alternate" hreflang="' + l + '" href="' + h + '">').join('\\n');

{ '@type': 'TouristTrip', name: x[lang].name, description: x[lang].text,
  provider: { '@id': site.origin + '/#agency' },
  offers: { '@type': 'Offer', price: x.price, priceCurrency: 'AED', availability: 'https://schema.org/InStock' } }`
      }
    ],
    testing: ['9 automated tests: title and description length, one h1, lang/dir, canonical, JSON-LD validity and types, reciprocal hreflang, sitemap/robots/OG image, accessible SVG names, genuine Arabic content', 'A test caught my own 73-character English title before it shipped; I shortened it and the test now guards it', 'Both pages score 100/100 on my UAE SEO Audit Toolkit'],
    deliverables: ['Generator and tests', 'Generated English and Arabic pages, sitemap, robots.txt', 'README with measured results and limits'],
    limitations: ['Demo brand and placeholder prices; no real traffic or ranking data', 'Arabic copy needs native-speaker review before real use', 'Share image is placeholder art'],
    images: [],
    repo: `${GH}/rohith-mohan-software-engineering-portfolio/tree/main/uae-seo-projects/dubai-bilingual-seo-landing`,
    facts: [{ label: 'Audit score', value: '100 / 100' }, { label: 'Languages', value: 'English + Arabic (RTL)' }, { label: 'Page weight', value: '7 to 9 KB' }, { label: 'Tests', value: '9' }]
  },

  {
    slug: 'uae-keyword-content-planner',
    title: 'UAE Keyword & Content Planner',
    kind: 'Independent project',
    tagline: 'Python tool that clusters UAE search keywords by language, emirate and intent, maps them to pages and finds content gaps.',
    origin: 'Independent project. The sample keywords are my own seed lists for the travel and interior-design sites I built; they are not search-volume data.',
    problem: 'UAE searchers mix English and Arabic, add an emirate or area, and range from buyers to readers. A flat keyword list does not say which pages to build or which topics a site is missing.',
    approach: [
      'Detect language per keyword and the first-named emirate (English and Arabic names, plus areas such as JLT or Marina).',
      'Classify intent from English and Arabic cue words and give each intent a weight.',
      'Cluster by topic after removing place, intent and filler words; variants merge when one head is contained in another. Guides and buyer pages never share a cluster, and languages never mix.',
      'Score clusters transparently (intent x demand x local boost, discounted by difficulty) and say plainly when no volume data was supplied.',
      'Compare clusters with an existing-pages CSV to mark content gaps, and flag topics that need both a guide and a service page.',
      'The first output showed weak clustering (a stemmer turned "majlis" into "majli", "designer" and "design" did not merge, one cluster mixed buyers and readers), so I fixed the rules and added tests for each case.'
    ],
    features: ['Arabic and English keyword handling', 'Emirate and intent detection', 'Topic clustering and page-type suggestion', 'Priority score with optional volume and difficulty', 'Content-gap report against existing pages', 'Cannibalisation warnings', 'CSV (Excel-safe Arabic) and Markdown output'],
    architecture: ['lexicon.py: UAE word lists', 'analyze.py: detection, clustering, scoring, gaps', 'report.py: CSV and Markdown', 'cli.py: command line'],
    stack: ['Python 3.10+', 'Standard library only', 'unittest', 'CSV', 'Arabic text handling'],
    snippets: [
      {
        title: 'Clusters merge variants but never mix guides, buyers or languages', lang: 'python', file: 'planner/analyze.py (condensed)',
        code: `def cluster(keywords):
    groups = {}
    for k in sorted(keywords, key=lambda k: len(k.head.split())):
        words, guide = set(k.head.split()), k.intent == "informational"
        key = next(((h, l, g) for (h, l, g) in groups
                    if l == k.language and g == guide and h and set(h.split()) <= words), None)
        key = key or (k.head or k.text.lower(), k.language, guide)
        groups.setdefault(key, Cluster(key[0], k.language)).keywords.append(k)
    return sorted(groups.values(), key=lambda c: (-c.priority(), c.head))`
      }
    ],
    testing: ['15 unittest cases: language, emirate (first named wins), intent, head terms, clustering, volume and difficulty scoring, gap matching and the full CLI', 'Run with python -W error::ResourceWarning so unclosed files fail the tests'],
    deliverables: ['CLI and library', 'Sample keyword lists and example plans for the travel and interior-design sites', 'README with results and limits'],
    limitations: ['Rule-based word lists, not machine learning; Arabic by word list, not morphology', 'Broad topics such as "interior design" collect many sub-services and need manual splitting', 'No search-volume data in the samples, so priorities are directional'],
    images: [],
    repo: `${GH}/rohith-mohan-software-engineering-portfolio/tree/main/uae-seo-projects/uae-keyword-content-planner`,
    facts: [{ label: 'Travel sample', value: '30 keywords → 20 clusters' }, { label: 'Content gaps', value: '20 of 20 on Gomakto' }, { label: 'Languages', value: 'English + Arabic' }, { label: 'Tests', value: '15' }]
  }
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
