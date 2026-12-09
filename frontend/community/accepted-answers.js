const C = window.Community;
const form = document.querySelector('#filters');
async function load() {
  const postId = form.elements.postId.value.trim();
  const result = await C.request(`accepted-answers/${encodeURIComponent(postId)}`);
  C.notify(result.title + (result.answer ? ' — Answer accepted' : ' — No accepted answer'));
  C.list(result.replies, reply => {
    const selected = result.answer?._id === reply._id;
    const card = C.card((reply.author?.name || 'Former student') + (selected ? ' — Accepted answer' : ''), reply.content);
    if (result.canEdit) card.append(C.button(selected ? 'Remove acceptance' : 'Accept answer', async () => {
      await C.request(`accepted-answers/${postId}`, selected ? 'DELETE' : 'PUT', selected ? undefined : { commentId: reply._id });
      await load();
    }));
    return card;
  });
}
C.form('filters', load);
const initial = new URLSearchParams(location.search).get('post');
if (initial) { form.elements.postId.value = initial; load().catch(e => C.notify(e.message, true)); }
