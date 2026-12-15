import isAbsoluteUrl from "is-absolute-url"

export const report = (message) => `[eleventy-plugin-robots] ${message}`
export const warn = (message) => console.log(report(message))
export const error = (message) => new Error(report(message))


/** @param {Omit<import("./typedefs").EleventyPluginRobotsTxtOptions, 'shouldBlockAIRobots'>} options */
export const getRobotsTxt = (options) => {
  const { sitemapURL, rules } = options

  let robotsTxt = ''
  if (sitemapURL) {
    if (!isAbsoluteUrl(sitemapURL)) {
      throw error(`"${sitemapURL}" is not an absolute URL.`)
    }
    robotsTxt += `Sitemap: ${sitemapURL}`
    if (rules?.size) {
      robotsTxt += '\n\n'
    }
  }
  if (rules) {
  // Concatenate declaration block per user agent group
    robotsTxt += Array.from(rules).map(([userAgents, pathRules]) => {
      let userAgentGroup = ''
      // Handle single user agent strings and arrays in one go
      const userAgentsArray = [].concat(userAgents)
      // Group user agents together
      userAgentGroup += userAgentsArray.map((agent) => `User-agent: ${agent}`).join('\n')
      if (!pathRules.length) {
        throw error(`No path rules specified for user agent(s): ${userAgents.join(',')}.`)
      }
      userAgentGroup += '\n'
      // After the user agent declarations, list the path rules
      userAgentGroup += pathRules.map((pathRule) => {
        if (pathRule.allow) {
          return `Allow: ${pathRule.allow}`
        } else if (pathRule.disallow) {
          return `Disallow: ${pathRule.disallow}`
        } else {
          throw error(`Invalid path rule (${pathRule.toString()}). A path rule must be an object with either an "allow" or "disallow" key.`)
        }
      }).join('\n')
      return userAgentGroup
    })
      // Blank line between groups is not strictly required but makes it easier to read the output file
      .join('\n\n')
  }

  return robotsTxt
}
