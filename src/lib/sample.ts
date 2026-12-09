// A made-up candidate and job, so a new user can see a full submittal in one click.
// Creating a submittal from exactly this pair is free and never uses up an allowance.

export const SAMPLE_RESUME = `EMILY ROSS
New York, NY · emily.ross@example.com · (555) 010-2231 · linkedin.com/in/example-emily

SUMMARY
Senior AEM developer with 8 years building Adobe Experience Manager sites for retail and banking brands. Comfortable across back end (Java, Sling, OSGi) and front end (HTL, React).

EXPERIENCE
Senior AEM Developer, Northwind Retail (sample company), New York, NY. March 2022 to present
- Led the move of 14 brand sites from AEM 6.5 on-premise to AEM as a Cloud Service in 2024
- Built Sling Models and OSGi services for product and promotion components used across all brands
- Set up Cloud Manager pipelines and code-quality gates with the DevOps team
- Mentor three junior developers and run weekly code reviews

AEM Developer, Contoso Bank (sample company), Jersey City, NJ. June 2018 to February 2022
- Built editable templates, content fragments and experience fragments for the public banking site
- Integrated AEM with Adobe Target and Adobe Analytics
- Wrote JCR queries and Oak indexes that cut author-side page load times

Junior Java Developer, Fabrikam Digital (sample company), Newark, NJ. July 2016 to May 2018
- Java and Spring web services; first AEM components on a client microsite

SKILLS
AEM 6.x and AEM as a Cloud Service, Java 11, Apache Sling, OSGi, JCR/Oak, HTL, React, JavaScript, Maven, Git, Jenkins, Cloud Manager

EDUCATION
B.S. Computer Science, Rutgers University, 2016`;

export const SAMPLE_JD = `Senior AEM Developer (contract to hire), New York, NY (hybrid, 3 days on site)

Our client, a national retailer, is replatforming its brand sites on AEM as a Cloud Service and needs a senior developer to lead component development.

Must have:
- 5+ years of hands-on AEM development
- Strong Java with Apache Sling, OSGi and JCR
- Experience with AEM as a Cloud Service and Cloud Manager
- Adobe Certified Expert (AEM Sites Developer)

Nice to have:
- React or another modern front-end framework
- Adobe Target or Adobe Analytics integration
- Experience mentoring other developers

Rate: [client rate]. Must be able to work on site in New York three days a week.`;

export function isSample(resume: string, jd: string): boolean {
  const norm = (s: string) => s.replace(/\r\n/g, "\n").trim();
  return norm(resume) === norm(SAMPLE_RESUME) && norm(jd) === norm(SAMPLE_JD);
}
