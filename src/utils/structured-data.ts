import site from '../content/site.json';
import header from '../content/header.json';
import pricing from '../content/pricing.json';
import program from '../content/program.json';
import faq from '../content/faq.json';

// Розмітка schema.org для пошуковиків. Усі дані беруться з файлів контенту
export function structuredData(url: string, image: string) {
  const { course, author } = site;
  const organization = { '@id': `${url}#organization` };
  const person = { '@id': `${url}#author` };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'EducationalOrganization',
        ...organization,
        name: site.name,
        url,
        logo: new URL('/icon-512.png', url).href,
        founder: person,
        sameAs: header.contacts.links.map((link) => link.href),
      },
      {
        '@type': 'Person',
        ...person,
        name: author.name,
        jobTitle: author.jobTitle,
        sameAs: header.contacts.links.map((link) => link.href),
      },
      { '@type': 'WebSite', '@id': `${url}#website`, name: site.name, url, inLanguage: site.lang, publisher: organization },
      {
        '@type': 'Course',
        '@id': `${url}#course`,
        name: course.name,
        description: site.description,
        url,
        image,
        inLanguage: site.lang,
        educationalLevel: course.level,
        provider: organization,
        syllabusSections: program.modules.map((module) => ({ '@type': 'Syllabus', name: module.title })),
        offers: pricing.plans.map((plan) => ({
          '@type': 'Offer',
          name: plan.name,
          description: plan.tagline,
          category: 'Paid',
          price: plan.price.replace(/[^\d.]/g, ''),
          priceCurrency: course.currency,
          url: `${url}#pricing`,
        })),
        hasCourseInstance: {
          '@type': 'CourseInstance',
          courseMode: 'Online',
          startDate: course.startDate,
          instructor: person,
          courseSchedule: { '@type': 'Schedule', repeatCount: course.weeks, repeatFrequency: 'Weekly' },
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: faq.columns.flat().map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  };
}
