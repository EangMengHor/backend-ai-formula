      const data = block.content
        .replace("undefined", "")
        .replace(
          /\[(\d+)\]/g,
          (_, n) => `<sup data-source="${n}">[${n}]</sup>`, |

<ReactMarkdown
className={isDeepThink ? "module font-figtree" : "module"}
children={data}
remarkPlugins={[remarkGfm, remarkMath]}
rehypePlugins={[rehypeRaw, rehypeKatex]}
components={{
sup: ({ node, ...props }) => {
try {
const sourceId = props["data-source"];
if (sourceId) {
const idx = Number(sourceId);
const urls = citations.map((item) => ({ url: item }));

                    const url = urls[idx - 1];
                    if (url)
                      return (
                        <CitationHoverCard index={idx} metadata={url.url} />
                      );
                  }
                  // default <sup> if something’s wrong
                  return <sup {...props}>{props.children}</sup>;
                } catch (error) {
                  console.error("Error rendering sup:", error);
                  return <div />;
                }
              },
              table: ({ children }) => (
                <table style={styles.table}>{children}</table>
              ),
              th: ({ children }) => <th style={styles.th}>{children}</th>,
              td: ({ children }) => <td style={styles.td}>{children}</td>,
            }}
          />

this is my code

and i want to make it more standard

i have many sections that i want to show with this and also have vision expand this easily

so data block.content will be raw and plain text streaming or directly rendered by AI or chat history

how here is the behaviour i want

there are total 4 blocks that i am working on
1.visual 2. document 3. automation 4. alphafold

this 4 section needed to be supported
and i also want behaviour where i just enter idenfier in the function and parser function identify detect the new object

1. visual
   <visual>
   <name>asdasd</name>
   {mermaid diagram}
   </visual>

- support this

2. document
   <document>
   <name>asdas</name>
   </document>

3. alphafold
   <showUniProt>
   <name>asda</name>
   {id}
   <showUniProt>

4. automation
   <automationCard>
   <name>asda</name>
   <task>adsasd</task>
   <time>asd</time>
   <outputFormat>asdasd</outputFormat>
   </automationCard>

you need to make the code that support this

since this code is used when streaming the data we need to detect with closing tag is done and if not then we return object with tag of that object and isCompleted:false so we can show loading animation

i want totally standard approuch for this where i just pass the idenfier sub data and it returns me parsed content, logic will be same as citations in above example

example of standardized behaviour i want,below are the complete map of idenfied and object returned

parser({
idenfier:[
{
tagName:"visual",
idenfier:"<visual>",
subContent:[
{
name:"name",
idenfier:"<name>",
isIncludeRest:false
},
{
name:"rest",
idenfier:"",
isIncludeRest:true // this is where you put all the content after </name> and before </visual> so rest is special parsing object where everything wrapped after last closing tag and next opening tag will be included
}
]
},
{
tagName:"automation",
idenfier:"<automationCard>",
subContent:[
{
name:"name",
idenfier:"<name>",
isIncludeRest:false
},
{
name:"task",
idenfier:"<task>",
isIncludeRest:false
},
{
name:"time",
idenfier:"<time>",
isIncludeRest:false
},
{
name:"outputFormat",
idenfier:"<outputFormat>",
isIncludeRest:false
},
]
}
]
},
data:`hello i am your ai agent,
here is your visual
<visual>
<name>visual</name>
flowchart TD // <-- comes under rest
A["asd] -> B["Asd"] // <-- comes under rest
end; // <-- comes under rest
</visual>
and here is your automations

   <automationCard>
   <name>asda</name>
   <task>adsasd</task>
   <time>asd</time>
   <outputFormat>asdasd</outputFormat>
   </automationCard>

`
)

....same for others

output must be such way that it all comes under div and with data-source=tagName
there should be isCompleted flag also which changes when we idenfy root closing object
after we have root closing object then we must have all the subContent mention
if they are all are not present then add error=true

dont work on ReactMarkdown just render then in simple div and if iscompleted=false the p tag with loading ....
