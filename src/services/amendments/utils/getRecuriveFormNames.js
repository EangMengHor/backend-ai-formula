import { formDependencyTreeData } from "../dump/formDependencyTree";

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
        const formDependencyElement = formDependencyTreeData.find(item => item.formId === form);
        
        if (formDependencyElement && formDependencyElement.dependencies) {
            // Recursively get dependencies, excluding already visited ones
            const unvisitedDependencies = formDependencyElement.dependencies.filter(dep => !visited.has(dep));
            
            if (unvisitedDependencies.length > 0) {
                const recursiveDependencies = getRecursiveFormName(unvisitedDependencies, visited);
                recursiveDependencies.forEach(dep => result.add(dep));
            }
        }
    }
    
    return Array.from(result);
}

// test
console.log(getRecursiveFormName(['1040X', 'W-3c']));