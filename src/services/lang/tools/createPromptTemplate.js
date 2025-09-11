import { tool } from "@langchain/core/tools";

export async function createPromptTemplateTool(socket,userId) {

    return tool(
        async function (promptTemplateData) {},
        {
            name:"create_new_prompt_template", 
            description:`
                use this tool to create prompt template for user.
                It sets up a prompt template for user to use in future.
                directly call this when user tell to create template
            `,
            schema:{}
        }
    )

}