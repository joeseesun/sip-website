# Deployment Notes (`sip.qiaomu.ai`)

1. DNS: Cloudflare `A sip.qiaomu.ai -> 76.13.103.27` (`proxied: false`).
2. Initial HTTP vhost: copy `sip.qiaomu.ai.http.conf` to `/www/server/panel/vhost/nginx/sip.qiaomu.ai.conf`, reload Nginx.
3. Certificate: `certbot certonly --webroot -w /www/wwwroot/sip.qiaomu.ai -d sip.qiaomu.ai --key-type ecdsa`.
4. HTTPS vhost: copy `sip.qiaomu.ai.headers.conf` to `/etc/nginx/snippets/`, replace the vhost with `sip.qiaomu.ai.conf`, `nginx -t && nginx -s reload`, verify `certbot renew --cert-name sip.qiaomu.ai --dry-run`.
5. Check that /sw.js revalidates and both /manifest.webmanifest and /en/manifest.webmanifest serve application/manifest+json.
6. Sync static build: `npm run deploy`.
7. The deploy workflow syncs `dist/` only. Apply changes to these Nginx files by hand, then verify caching, compression and security headers:

```sh
curl -sI -H 'Accept-Encoding: gzip' https://sip.qiaomu.ai/ | grep -iE 'strict-transport|cache-control|content-encoding'
curl -sI -H 'Accept-Encoding: gzip' 'https://sip.qiaomu.ai/styles.css?v=check' | grep -iE 'cache-control|content-encoding'
```
