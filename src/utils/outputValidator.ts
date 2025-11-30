// Utility to validate Implementation Agent output structure

export interface ValidationResult {
  isValid: boolean
  errors: string[]
}

export interface OutputSections {
  hasPhases: boolean
  hasScenarios: boolean
  hasEmotes: boolean
  hasDialogue: boolean
  hasFollowUp: boolean
}

/**
 * Validates that the Implementation Agent output contains required sections
 */
export function validateOutputStructure(output: string): ValidationResult {
  const errors: string[] = []
  
  const sections = detectSections(output)
  
  if (!sections.hasPhases) {
    errors.push('Missing phases section')
  }
  
  if (!sections.hasScenarios) {
    errors.push('Missing scenarios section')
  }
  
  if (!sections.hasEmotes) {
    errors.push('Missing suggested emotes section')
  }
  
  if (!sections.hasDialogue) {
    errors.push('Missing suggested dialogue section')
  }
  
  if (!sections.hasFollowUp) {
    errors.push('Missing follow-up development section')
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  }
}

/**
 * Detects which sections are present in the output
 */
export function detectSections(output: string): OutputSections {
  return {
    hasPhases: /phase[s]?:/i.test(output),
    hasScenarios: /scenario[s]?:/i.test(output),
    hasEmotes: /suggested emote[s]?:|emote[s]?:/i.test(output),
    hasDialogue: /suggested dialogue:|dialogue:/i.test(output),
    hasFollowUp: /follow-up|follow up/i.test(output),
  }
}

/**
 * Validates emote command syntax (/me, /my, /do)
 */
export function validateEmoteCommands(output: string): ValidationResult {
  const errors: string[] = []
  const validCommands = ['/me', '/my', '/do']
  
  // Find all potential emote commands at start of line or after whitespace
  const emotePattern = /(?:^|\s)(\/\w+)/gm
  const matches = [...output.matchAll(emotePattern)]
  
  for (const match of matches) {
    const command = match[1].toLowerCase()
    if (!validCommands.includes(command)) {
      errors.push(`Invalid emote command: ${match[1]}`)
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  }
}

/**
 * Validates that /do emotes use third-person perspective
 */
export function validateDoEmotesThirdPerson(output: string): ValidationResult {
  const errors: string[] = []
  
  // Find all /do commands
  const doPattern = /\/do\s+([^\n]+)/gi
  const matches = [...output.matchAll(doPattern)]
  
  for (const match of matches) {
    const emoteText = match[1].toLowerCase()
    
    // Check for first-person pronouns with word boundaries
    const firstPersonPattern = /\b(i|me|my|mine|myself)\b/i
    const hasFirstPerson = firstPersonPattern.test(emoteText)
    
    if (hasFirstPerson) {
      errors.push(`/do emote uses first-person: ${match[0]}`)
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  }
}

/**
 * Validates that only valid GTA:W commands are used
 */
export function validateCommandUsage(
  output: string,
  validCommands: string[]
): ValidationResult {
  const errors: string[] = []
  
  // Find all commands at start of line or after whitespace
  const commandPattern = /(?:^|\s)(\/\w+)/gm
  const matches = [...output.matchAll(commandPattern)]
  
  const uniqueCommands = [...new Set(matches.map(m => m[1].toLowerCase()))]
  
  for (const command of uniqueCommands) {
    if (!validCommands.some(valid => valid.toLowerCase() === command)) {
      errors.push(`Command not in GTA:W command list: ${command}`)
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  }
}
