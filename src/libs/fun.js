function outputCompiler(name,goal,finalRes,team){
    return `
    <|agent|> 
    <|title| ${name} <|title|>
    <|goal| ${goal} <|goal|>
    ${team && team.length > 0 ? team.map(item=>{
    
    return team && team.length > 0 ? (`<|team| "${item}" <|team|>`) : ""
    }) : ""}
    ${finalRes}
    <|end|>
    `
}

export {
    outputCompiler
}