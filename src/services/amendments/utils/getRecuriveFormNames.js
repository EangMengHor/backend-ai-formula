import { IRSResult as formDependencyTreeData } from "../IRSConstant.js";

export default function getRecursiveFormName(coreFormNames, visited = new Set()) {
    const result = new Set();
    
    for (const form of coreFormNames) {
        // Skip if already processed to avoid infinite loops
        if (visited.has(form)) {
            continue;
        }
        // Add current form to result and visited set
        result.add(form);
        visited.add(form);
        
        // Find dependencies for current form
        const formDependencyElement = formDependencyTreeData.find(item => item.formID === form);
        
        if (formDependencyElement && formDependencyElement.relationship.dependencies) {
            // Recursively get dependencies, excluding already visited ones
            const unvisitedDependencies = formDependencyElement.relationship.dependencies.filter(dep => !visited.has(dep));
            
            if (unvisitedDependencies.length > 0) {
                const recursiveDependencies = getRecursiveFormName(unvisitedDependencies, visited);
                recursiveDependencies.forEach(dep => result.add(dep));
            }
        }
    }
    
    return Array.from(result);
}
