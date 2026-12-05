const filters = document.querySelector("#bibliography-filters");
const search = document.querySelector("#citation-search");
const topic = document.querySelector("#citation-topic");
const count = document.querySelector("#citation-count");

function normalize(value) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

const citations = Array.from(document.querySelectorAll("#citations > li"), (item) => ({
  item,
  text: normalize(item.textContent),
  topics: item.dataset.topics.split(" "),
}));

function updateResults() {
  const terms = normalize(search.value).trim().split(/\s+/);
  let matches = 0;
  for (const { item, text, topics } of citations) {
    const matchesSearch = terms.every((term) => text.includes(term));
    const matchesTopic = !topic.value || topics.includes(topic.value);
    item.hidden = !(matchesSearch && matchesTopic);
    if (!item.hidden) matches++;
  }
  count.textContent = matches === 1 ? "1 reference" : matches + " references";
}

filters.addEventListener("submit", (event) => event.preventDefault());
search.addEventListener("input", updateResults);
topic.addEventListener("change", updateResults);
const requestedTopic = new URLSearchParams(location.search).get("topic");
if (Array.from(topic.options).some((option) => option.value === requestedTopic)) {
  topic.value = requestedTopic;
}
filters.hidden = false;
updateResults();
