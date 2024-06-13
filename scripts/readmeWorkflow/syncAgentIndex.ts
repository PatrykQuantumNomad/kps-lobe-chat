import { consola } from 'consola';
import { markdownTable } from 'markdown-table';
import qs from 'query-string';

import { AGENT_REPO, AGENT_SPLIT, DataItem, MARKET_URL } from './const';
import { fetchAgentIndex, genLink, genTags, readReadme, updateReadme, writeReadme } from './utlis';

const genAgentTable = (data: DataItem[]) => {
  const content = data.slice(0, 4).map((item) => [
    [
      genLink(
        item.meta.title.replaceAll('|', ','),
        qs.stringifyUrl({
          query: { agent: item.identifier },
          url: MARKET_URL,
        }),
      ),
      `<sup>By **${genLink(item.author, item.homepage)}** on **${(item as any).createAt}**</sup>`,
    ].join('<br/>'),
    [item.meta.description.replaceAll('|', ','), genTags(item.meta.tags)].join('<br/>'),
  ]);
  return markdownTable([
    ['Recent Submits', 'Description'],
    ...content,
  ]);
};

const runAgentTable = async () => {
  const data = await fetchAgentIndex();
  const md = readReadme();
  const mdTable = genAgentTable(data);
  const newMd = updateReadme(
    AGENT_SPLIT,
    md,
    [mdTable, `> 📊 Total agents: ${genLink(`<kbd>**${data.length}**</kbd> `, AGENT_REPO)}`].join(
      '\n\n',
    ),
  );
  writeReadme(newMd);
  consola.success('Sync agent index success!');
};

export default async () => {
  await runAgentTable();
};
