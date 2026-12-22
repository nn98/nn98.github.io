# nn98.github.io

김윤서 포트폴리오. React + Vite.

- 개발: `npm i && npm run dev`
- 내용: `src/content.js` 한 파일. 웹과 PDF가 같은 화면을 쓴다.
- PDF: `npm run build`가 빌드한 화면을 크롬으로 인쇄해 `dist/kimyunseo-portfolio.pdf`를 만든다(`scripts/pdf.mjs`). 인쇄 모양은 `src/style.css`의 `@media print`.
- 배포: main에 push하면 GitHub Actions가 빌드해 Pages로 올린다.
