(() => {
  // The flows describe capabilities visible to users, not private infrastructure.
  const studies = [
    [
      "How can recruiters retrieve a résumé without leaving the hiring workflow?",
      "Recruiter|Choose a candidate and attach or retrieve a résumé.",
      "ASP.NET|The HRMS service handles the request in the context of a candidate.",
      "Azure Blob Storage|Store the résumé file or return it for review.",
      "Blob storage keeps file handling separate from relational queries. That creates two possible failure points. A useful test is to interrupt an upload and check what the recruiter sees on retry.",
    ],
    [
      "How can hiring teams start a background check inside an interview system?",
      "Hiring team|Select the candidate whose interview is in progress.",
      "IMS|Initiate the check within the existing hiring workflow.",
      "OnGrid|The external verification service receives the request.",
      "An external service can accept a request even if the caller times out. Before repeating a check, the integration should distinguish a delayed response from a rejected submission.",
    ],
    [
      "What can a reader discover without a starting title?",
      "Reader|Start with a book or browse the popularity list.",
      "Flask|Serve the selected discovery route.",
      "Ratings|Use reader ratings to surface related titles or popular books.",
      "Popularity works for a new visitor but can bury niche titles. An evaluation should separate visitors who have a book in mind from those browsing without one.",
    ],
    [
      "How can a Discord group schedule a meeting and keep the follow-up in reach?",
      "Discord|Start the scheduling workflow where the group already chats.",
      "Python · FastAPI|Coordinate the meeting providers and calendar integration.",
      "Meeting tools|Schedule on Zoom or Google Meet, sync Google Calendar and save minutes.",
      "A meeting link and a calendar entry have different lifetimes. If calendar sync fails after meeting creation, retrying just the calendar step avoids creating a second room.",
    ],
    [
      "How do posting and browsing fit into one job board?",
      "Recruiter|Enter an opening using a web form.",
      "Spring MVC|Route requests to a service layer that handles job data.",
      "Candidate|Browse available openings through JSP views.",
      "A service layer adds code to a small application. In return, validation can be tested without rendering a page, and the same rules can support a second client.",
    ],
    [
      "How can a visitor ask a studio about a specific sculpture?",
      "Gallery|Browse the collection on desktop or mobile.",
      "React · TypeScript|Present the chosen piece with its enquiry action.",
      "WhatsApp|Hand the conversation to the studio’s messaging channel.",
      "The handoff keeps enquiries in a familiar tool but takes the visitor out of the gallery. A useful mobile test is to return from chat and check whether the selected sculpture is still easy to find.",
    ],
    [
      "Where should invalid student records be rejected?",
      "API client|Submit a student record or request a change.",
      "FastAPI|Validate input before issuing an asynchronous operation.",
      "Motor · MongoDB|Read or persist student documents.",
      "Asynchronous I/O allows other requests to progress while the database responds. It does not prevent conflicting updates. A concurrency test should cover two edits to one record.",
    ],
    [
      "How can a small console app keep transaction rules easy to test?",
      "Console|Read a password and a requested operation.",
      "Java classes|Separate deposit, withdrawal and balance enquiry logic.",
      "Balance|Report the resulting balance to the console.",
      "Separating operations makes boundary cases easy to isolate. A withdrawal test should check both the message and the unchanged balance when funds are insufficient. This is a learning project.",
    ],
  ];
  const cards = [...document.querySelectorAll("#projects article")];
  const picker = document.querySelector("#system");
  const dialog = document.querySelector("#study");
  const flow = document.querySelector("#flow");
  const caption = document.querySelector("#stage");
  function render(index) {
    const card = cards[index];
    const [problem, ...steps] = studies[index];
    picker.selectedIndex = index;
    document.querySelector("#question").textContent = problem;
    document.querySelector("#trade").textContent = steps.pop();
    flow.replaceChildren();
    steps.forEach((step, i) => {
      const [name, description] = step.split("|");
      const button = document.createElement("button");
      button.textContent = name;
      button.onclick = () => {
        for (const node of flow.children)
          node.setAttribute("aria-pressed", node === button);
        caption.textContent = description;
      };
      flow.append(button);
    });
    flow.firstChild.click();
    document.querySelector("#study-title").textContent = picker.value;
    document
      .querySelector("#outcome")
      .replaceChildren(
        card.querySelector("p").cloneNode(true),
        card.querySelector("ul").cloneNode(true),
      );
    document
      .querySelector("#sources")
      .replaceChildren(
        ...[...card.querySelectorAll("a")].map((a) => a.cloneNode(true)),
      );
  }
  cards.forEach((card, i) => {
    picker.add(new Option(card.querySelector("h3").textContent));
    const button = document.createElement("button");
    button.textContent = "Case study →";
    button.setAttribute(
      "aria-label",
      "Case study for " + picker.options[i].text,
    );
    button.onclick = () => {
      render(i);
      openStudy();
      dialog.scrollTop = 0;
    };
    card.querySelector(".project-actions").prepend(button);
  });
  picker.onchange = () => render(picker.selectedIndex);
  document.querySelector("#inspect").onclick = () => openStudy();
  dialog.addEventListener("close", () => {
    document
      .querySelector("#architecture")
      .append(document.querySelector("#diagram"));
  });
  function openStudy() {
    document
      .querySelector("#study-flow")
      .append(document.querySelector("#diagram"));
    dialog.showModal();
  }
  render(0);
  document.querySelector("#workflow-summary").hidden = true;
  document.querySelector("#workflow-controls").hidden = false;
  document.querySelector("#diagram").hidden = false;
})();
