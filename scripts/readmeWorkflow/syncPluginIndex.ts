import { consola } from 'consola';
import { markdownTable } from 'markdown-table';

import { DataItem, PLGUIN_URL, PLUGIN_REPO, PLUGIN_SPLIT } from './const';
import { fetchPluginIndex, genLink, genTags, readReadme, updateReadme, writeReadme } from './utlis';

const genPluginTable = (data: DataItem[]) => {
  const content = data
    .slice(0, 4)
    .map((item) => [
      [
        genLink(item.meta.title.replaceAll('|', ','), PLGUIN_URL),
        `<sup>By **${item.author}** on **${item.createdAt}**</sup>`,
      ].join('<br/>'),
      [item.meta.description.replaceAll('|', ','), genTags(item.meta.tags)].join('<br/>'),
    ]);
  return markdownTable([
    ['Recent Submits', 'Description'],
    ...content,
  ]);
};

const runPluginTable = async () => {
  const data = await fetchPluginIndex();
  const md = readReadme();
  const mdTable = genPluginTable(data);
  const newMd = updateReadme(
    PLUGIN_SPLIT,
    md,
    [mdTable, `> 📊 Total plugins: ${genLink(`<kbd>**${data.length}**</kbd>`, PLUGIN_REPO)}`].join(
      '\n\n',
    ),
  );
  writeReadme(newMd);
  consola.success('Sync plugin index success!');
};

export default async () => {
  await runPluginTable();
};
