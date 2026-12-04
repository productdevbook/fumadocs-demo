export interface Release {
  tag_name: string
  name: string | null
  published_at: string | null
  created_at: string
  html_url: string
  body: string | null
  draft: boolean
  prerelease: boolean
}

const api = "https://api.github.com/repos/fuma-nama/fumadocs/releases?per_page=100"

const releases: unknown[] = []
// GitHub lists only the newest 1000 releases
for (let page = 1; page <= 10; page++) {
  const response = await fetch(`${api}&page=${page}`)
  if (!response.ok) throw new Error(await response.text())
  const list = (await response.json()) as Release[]
  for (const release of list) {
    if (release.draft) continue
    releases.push({
      id: release.tag_name,
      title: release.name || release.tag_name,
      date: release.published_at ?? release.created_at,
      url: release.html_url,
      content: release.body || undefined,
      prerelease: release.prerelease,
    })
  }
  if (list.length < 100) break
}

await Bun.write("content/changelog.json", JSON.stringify(releases))
console.log(`${releases.length} releases in content/changelog.json`)
