/** Calls the back end. Throws an Error whose message can be shown to the person. */
export default async function api(path, method = 'GET', body) {
  let response;
  try {
    response = await fetch(`/api/admin/${path}`, {
      method,
      headers: body && { 'content-type': body instanceof Blob ? body.type : 'application/json' },
      body: body instanceof Blob ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach the site. Check your internet and try again.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error ?? 'Something went wrong. Try again.'), { status: response.status });
  return data;
}
