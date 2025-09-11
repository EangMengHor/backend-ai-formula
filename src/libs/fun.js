function outputCompiler(name, goal, finalRes, team) {
  return `
    <|agent|> 
    <|title| ${name} <|title|>
    <|goal| ${goal} <|goal|>
    ${
      team && team.length > 0
        ? team.map((item) => {
            return team && team.length > 0 ? `<|team| "${item}" <|team|>` : "";
          })
        : ""
    }
    ${finalRes}
    <|end|>
    `;
}
const currDateInStr = () => {
  const date = new Date();
  return date.toISOString().replace("T", " ").split(".")[0];
};
export { outputCompiler, currDateInStr };
