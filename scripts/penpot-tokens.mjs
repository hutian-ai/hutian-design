import { watchFile } from "node:fs";
import {
  input,
  layoutFile,
  memberFile,
  parts,
  output,
  read,
  render,
  replace,
} from "./penpot-theme.mjs";

function sync() {
  const css = render(
    JSON.parse(read(input)),
    JSON.parse(read(parts)),
    JSON.parse(read(layoutFile)),
  );
  if (replace(output, css)) console.log("已更新聊天主题");
}
sync();
if (process.argv.includes("--watch")) {
  console.log("监听 Penpot 导出文件", input, parts);
  for (const file of [input, parts, layoutFile, memberFile])
    watchFile(file, { interval: 700 }, () => {
      try {
        sync();
      } catch (error) {
        console.error("保留上次样式。", error.message);
      }
    });
}
