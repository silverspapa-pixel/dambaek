// CI 전용: EAS 프로젝트 ID로 app.json 의 updates.url 을 채웁니다.
const fs = require('fs');
const projectId = process.argv[2];
if (!/^[0-9a-f-]{36}$/.test(projectId || '')) {
  console.error('EAS 프로젝트 ID를 찾지 못했어요:', projectId);
  process.exit(1);
}
const app = JSON.parse(fs.readFileSync('app.json', 'utf8'));
app.expo.extra = { ...(app.expo.extra || {}), eas: { ...(app.expo.extra?.eas || {}), projectId } };
app.expo.updates = { ...(app.expo.updates || {}), url: `https://u.expo.dev/${projectId}` };
fs.writeFileSync('app.json', JSON.stringify(app, null, 2) + '\n');
console.log('updates.url =', app.expo.updates.url);
