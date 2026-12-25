# Enlift Website - Setup Guide (100% free)

## Folder overview
- index.html, blog.html, post.html, ebooks.html, reader.html, 404.html - pages
- css/style.css - all styling
- js/config.js - Google Form connection (edit this)
- content/*.json - home page text, blog posts, e-books (edited from /admin)
- admin/ - the editor where you write blogs and upload e-books
- uploads/ - images and PDFs uploaded from /admin
- robots.txt, sitemap.xml - for Google (SEO)

## 1. Connect the Google Form
Create a form with 5 Short answer/Paragraph questions: Full name, Email, Phone, Interested in, Message.
Settings > Responses: "Collect email addresses" = Do not collect; no sign-in required.
Three-dot menu > Get pre-filled link > fill all fields > Get link > Copy.
Put the entry.XXXX numbers and the /formResponse URL into js/config.js.

## 2. Preview on your laptop (Windows)
    python -m http.server 8000        -> http://localhost:8000
    npx decap-server                   -> (second terminal, only to test /admin locally)
Do not double-click index.html - blogs and e-books need the local server.

## 3. Deploy free (GitHub + Netlify)
1. Create a GitHub repo "enlift-website" and upload everything in this folder.
2. In admin/config.yml set repo: your-github-username/enlift-website
3. netlify.com > Add new site > Import from GitHub > choose repo > Deploy (no build command).

## 4. SEO - do this once your site address is final
1. Find and replace  https://your-site.netlify.app  with your real address in:
   index.html, blog.html, post.html, ebooks.html, reader.html, 404.html, robots.txt, sitemap.xml
2. Google Search Console (search.google.com/search-console) > Add property > your URL >
   verify > Sitemaps > submit sitemap.xml
3. Write a clear Short Summary for every blog post - it is used as the Google description.

## 5. Enable login for /admin (one time)
1. GitHub > Settings > Developer settings > OAuth Apps > New OAuth App
   Homepage URL: your site URL | Callback URL: https://api.netlify.com/auth/done
2. Netlify > Site configuration > Access & security > OAuth > Install provider > GitHub > paste ID + Secret.
3. Open https://your-site/admin > Login with GitHub.

## 6. Daily use (from /admin)
- Blog > Add post > title, date, summary, content > Publish
- E-books > Add > title, description, optional cover, PDF > Publish
- Home Page > edit heading, numbers, programs, audience, FAQs, contact email/phone
The site updates automatically about a minute after publishing.
Tip: compress PDFs (under 10-20 MB) so they open quickly on phones.
