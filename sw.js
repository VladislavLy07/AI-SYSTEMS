/* Each worker serves its complete static build, independently of the next rollout. */
const CACHE = 'bankflow-shell-academic-20261222';
const SHELL = ["./","./assets/catalog.js","./backend/server.py","./data/clients.csv","./data/employees.csv","./data/products.csv","./data/requests.csv","./data/requests_raw.csv","./database/schema.sql","./database/seed.sql","./delivery/academic/db/coursework-sql.zip","./delivery/academic/db/coursework.docx","./delivery/academic/db/coursework.sqlite","./delivery/academic/db/lr10-public.docx","./delivery/academic/db/lr10-queries.zip","./delivery/academic/db/lr10-results.xlsx","./delivery/academic/db/lr11-public.docx","./delivery/academic/db/lr11-queries.zip","./delivery/academic/db/lr11-results.xlsx","./delivery/academic/db/lr12-public.docx","./delivery/academic/db/lr12-queries.zip","./delivery/academic/db/lr12-results.xlsx","./delivery/academic/db/lr9-public.docx","./delivery/academic/db/lr9-queries.zip","./delivery/academic/db/lr9-results.xlsx","./delivery/academic/design/model-4.drawio","./delivery/academic/design/model-5.drawio","./delivery/academic/design/project-report.docx","./delivery/academic/iis/lr1-clean.xlsx","./delivery/academic/iis/lr1.docx","./delivery/academic/isit/kr9-mysql.zip","./delivery/academic/isit/kr9.docx","./delivery/academic/isit/lr1-mysql.zip","./delivery/academic/isit/lr1-public.docx","./delivery/academic/isit/lr2-mysql.zip","./delivery/academic/isit/lr2.docx","./delivery/academic/isit/lr3-mysql.zip","./delivery/academic/isit/lr3.docx","./delivery/academic/server/gorbanev-report.pdf","./delivery/academic/std/schedule.xlsx","./delivery/iis/AI_SYSTEMS_IIS.docx","./delivery/iis/AI_SYSTEMS_IIS.pdf","./delivery/iis/AI_SYSTEMS_IIS.zip","./delivery/server/AI_SYSTEMS_SIT.docx","./delivery/server/AI_SYSTEMS_SIT.pdf","./delivery/server/AI_SYSTEMS_SIT.zip","./delivery/server/works/http.txt","./delivery/server/works/lab10.cpp","./delivery/server/works/lab8.cjs","./delivery/server/works/results.txt","./delivery/server/works/sit-1.docx","./delivery/server/works/sit-10.docx","./delivery/server/works/sit-2.docx","./delivery/server/works/sit-3.docx","./delivery/server/works/sit-4.docx","./delivery/server/works/sit-5.docx","./delivery/server/works/sit-6.docx","./delivery/server/works/sit-8.docx","./delivery/server/works/sit-9.docx","./docs/08-physical-education.md","./docs/ARCHITECTURE.md","./docs/AUDIT.md","./docs/HQV.txt","./exports/01-databases.zip","./exports/02-vmip.zip","./exports/03-iis.zip","./exports/04-isit.zip","./exports/05-design.zip","./exports/06-server.zip","./exports/07-standards.zip","./icon-192.png","./icon-512.png","./icon.svg","./index.html","./interview.html","./kanygin.html","./manifest.webmanifest","./modules/01-databases/README.md","./modules/01-databases/demo.html","./modules/01-databases/queries.sql","./modules/02-vmip/README.md","./modules/02-vmip/calculation.py","./modules/02-vmip/information-compass.html","./modules/03-iis/BANKFLOW_LR1.ipynb","./modules/03-iis/BANKFLOW_LR1_report.docx","./modules/03-iis/README.md","./modules/03-iis/analysis-results.txt","./modules/03-iis/analysis.py","./modules/03-iis/category_hours.png","./modules/03-iis/evidence-analysis.png","./modules/03-iis/evidence-clean.png","./modules/03-iis/evidence-load.png","./modules/03-iis/hours_hist.png","./modules/03-iis/report.md","./modules/03-iis/requests_clean.csv","./modules/03-iis/requirements.txt","./modules/03-iis/status_hours.png","./modules/04-isit/README.md","./modules/04-isit/lab01_access.sql","./modules/04-isit/lab01_step1_root.sql","./modules/04-isit/lab01_step2_admin.sql","./modules/04-isit/lab01_step3_cleanup_root.sql","./modules/04-isit/lab02_employees.sql","./modules/04-isit/lab03_queries.sql","./modules/04-isit/mysql_bankflow.sql","./modules/05-design/barashko.html","./modules/05-design/org-before.svg","./modules/05-design/project.md","./modules/05-design/support-map.svg","./modules/06-server/README.md","./modules/06-server/exercises.js","./modules/06-server/lab-solutions.js","./modules/06-server/labs.html","./modules/06-server/package.json","./modules/06-server/server.js","./modules/07-standards/engineering.md","./modules/07-standards/plan.csv","./modules/07-standards/schedule.py","./modules/07-standards/schedule17.csv","./modules/07-standards/solutions.json","./modules/07-standards/variant-3.docx","./practicum.html","./src/app.js","./src/brokerage.js","./src/business.js","./src/data-quality.js","./src/deposit-studio.js","./src/deposits.js","./src/financial-studio.js","./src/financial.js","./src/knowledge.js","./src/laboratory.js","./src/liquidity-studio.js","./src/liquidity.js","./src/paper-studio.js","./src/paper.js","./src/quant.js","./src/standards.js","./src/studio.css","./src/studio.js","./src/style.css","./src/workspace.js","./study-downloads.html","./delivery/iis/results.html","./delivery/server/labs.html","./delivery/server/inches.html","./delivery/server/8.jpg","./delivery/server/9.jpg","./delivery/server/10.jpg","./delivery/server/lab-solutions.js","./delivery/server/defense/labs.html","./delivery/server/defense/guide.html","./delivery/server/defense/summary.html","./delivery/server/defense/style.css","./delivery/server/defense/logo.svg","./delivery/server/defense/lab-solutions.js","./delivery/server/defense/tasks.js","./delivery/server/defense/evidence.js","./delivery/server/defense/demo.js","./assets/fonts/inter-cyrillic-wght-normal.woff2","./assets/fonts/inter-latin-wght-normal.woff2"];
const paths = new Set(SHELL.map(path => new URL(path, self.registration.scope).pathname));

self.addEventListener('install', event => event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(path => new Request(new URL(path, self.registration.scope), {cache: 'reload'})));
    await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
    const keys = await caches.keys();
    const previous = keys.filter(key => key.startsWith('bankflow-shell-') && key !== CACHE);
    await Promise.all(previous.map(key => caches.delete(key)));
    await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    if (event.request.method !== 'GET' || !url.href.startsWith(self.registration.scope) || url.pathname.includes('/api/')) return;
    if (!paths.has(url.pathname) && event.request.mode !== 'navigate') return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        if (paths.has(url.pathname)) {
            const cached = await cache.match(event.request, {ignoreSearch: true});
            if (cached) return cached;
        }
        try {
            const response = await fetch(event.request);
            if (response.ok || event.request.mode !== 'navigate') return response;
        } catch {
            if (event.request.mode !== 'navigate') return Response.error();
        }
        return await cache.match(new URL('./index.html', self.registration.scope)) || Response.error();
    })());
});
