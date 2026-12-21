const COURSE_URL = 'https://rs.school';

export function AboutPage() {
  return (
    <section>
      <h1>About Character Catalog</h1>
      <p>
        Created by <strong>rostn</strong> as part of the{' '}
        <a href={COURSE_URL} target="_blank" rel="noopener noreferrer">
          RS School React Course
        </a>
        .
      </p>
      <p>
        This single-page application demonstrates URL-driven pagination, search filtering,
        master-detail views via nested routes, and automated unit and end-to-end testing.
      </p>
    </section>
  );
}
