# Namaq

Namaq is a framework on the great sources for students of knowledge (Quran, hadith,
sira and tarajim), with visuals and tools, every fact with its reference.

## Language

### Shared Quran wording

**Branch tree**:
A Quran tree formed either by wording repeated across at least two ayat or by an
explicitly named chapter-family rule. Its shared wording may begin anywhere in
an ayah.
_Avoid_: Opening tree, inside-ayah tree (these are positions, not different kinds)

**Tree occurrence**:
One place where a branch tree's shared wording occurs, identified by its ayah
and word offsets.

**Tree entry**:
A list-sized view of a branch tree. A large tree can have several entries, but
they all lead to the same complete tree.

**Original spelling**:
The exact spelling of a word or phrase in a particular ayah in Namaq's Quran
reader, including its marks.

**Same word**:
Two words in shared wording are the same word when they have the same letters,
the same root, and the same lemma or the same spelling. Their marks do not
decide it; the shared display shows the marks they have in common.
_Avoid_: same spelling (spellings that differ only in marks are still the same word)

**Shared display**:
The wording common to original spellings grouped together, retaining their
shared marks and omitting the marks that differ. It can differ from every
original spelling in the group.

### Graph exploration

**Exploration**:
A learner's growing view of entities and their recorded
relationships, built by following connections between them.
_Avoid_: Current graph (the panel's UI label for this same concept)

**Graph map**:
The shared arrangement of all entities and their recorded
relationships. Each exploration reveals a subset of this map, with subjects
occupying the same positions regardless of how they are reached.

**Show full graph**:
An action within an exploration that reveals the entire historical graph
without switching to a separate view.
_Avoid_: Overview (the separate view this action replaced)

**Show additions**:
An action that brings subjects revealed by an expansion or global relationship
filter into view together with their connecting subjects.

**Selected person**:
The person whose relationships the learner is currently inspecting or choosing
to expand.
_Avoid_: Starting person (the selection can change during an exploration)

**Entity**:
One thing the app shows or links: a person, a title, a battle, an event, a place, a story, an ayah. It has one
stable key (a person's slug, an ayah's surah:ayah) and one row in its own table, and every relation to another
entity points at that key, so nothing is written twice (owner, 2026-12-08). People and titles are files under
`data/entities/`; an ayah's row is its place in the mushaf. Search looks through the entities.
_Avoid_: Entry (one biography in a book), node, record (in new writing, for the thing itself)

**Exploration subject**:
An entity an exploration has revealed, whose recorded connections
the learner can inspect and expand. A selected person is a person chosen as
the current subject.

**Expansion**:
The revelation of subjects through a selected subject's chosen relationships.
Each subject's expansion choices are independent, and the exploration
retains subjects already revealed while further expansions add to it.
_Avoid_: Global relationship filter (the same relationship choices applied
with no subject selected, see below)

**Relationship type**:
The kind of recorded connection between two subjects, such as Father or
Wife, independent of any selected subject's perspective.
_Avoid_: Expansion relation, connection description (both describe a
relationship type from a particular subject's perspective)

**Expansion relation**:
The role of the relative or connected subject being revealed with respect to
the selected subject. For example, Father requests the selected person's father.

**Global relationship filter**:
A relationship type applied with no subject selected: it shows every
recorded connection of that type between subjects already in the
exploration, and introduces one hop of matching subjects for anyone present
who lacks theirs. Shares its relationship definitions with Expansion; only
the scope differs.
_Avoid_: Expansion (the subject-scoped counterpart)

**Filter-introduced subject**:
A subject added to the exploration by a global relationship filter's
automatic introduction, as distinct from a subject added by search,
selection, or an expansion.

**Introduction cap**:
The rule that a filter-introduced subject can never itself trigger the
same global relationship filter's automatic introduction again. Applies
per relationship type, not across all filters, and does not restrict
manually selecting and expanding a capped subject. The cap lasts for the
exploration, even if the subject is independently revealed or removed and
reintroduced; Start over begins a new exploration.

**Connection description**:
A statement of the first subject's relationship to the second subject. With
Aisha first and Abu Bakr second, that relationship is Daughter, even when the
connection was revealed through Aisha's Father expansion.
_Avoid_: Expansion relation (which describes the subject being requested)

**Collapse**:
The removal of one expansion's or global relationship filter's contribution
to an exploration. Subjects independently searched, expanded, or introduced
through another expansion or filter remain.

**Node type**:
The kind of entity represented in the graph: person, title, battle,
or event.
_Avoid_: Relationship type (which describes a connection between subjects)

**Explore**:
Reveals the selected subject's immediate connections of the relationship types
currently enabled, without following those neighbors onward through further
generations or other subjects. See
[ADR 0007](docs/adr/0007-filters-choose-the-relationship-vocabulary.md).
_Avoid_: All direct relations (the former name, which promised every recorded
type regardless of the switches); ancestors, descendants (both continue across
generations)

### A person's standing

**Title**:
An epithet the text gives a person, such as الصِّدِّيق or حَوَارِيُّ رَسُوْلِ اللهِ.
_Avoid_: Rank, role, label

**Status**:
The generation a person belongs to, `companion` or `tabii`, as the text places them.
_Avoid_: Title (for companion or tabi'i), classification

**Companion**:
A person who met the Prophet ﷺ while believing in him and died a Muslim.
_Avoid_: Sahabi (in English text)

**Ṭabaqa**:
The rank, from 1 to 12, that Ibn Hajar gives a narrator in تقريب التهذيب. It is
his judgment and is recorded with that source. It is not Status, and it is not
the death cohort the Siyar sorts its entries by.
_Avoid_: Layer (the drawing's bands are rows), generation (that is Status)

**Narrator**:
A person who passes on a report in a chain. A narrator is a person like any
other and has no separate record.
_Avoid_: Rawi (in English text)

**Office**:
A post a person held, with a scope and, where the text states them, dates, such as
caliph or amir of a province.
_Avoid_: Title (for caliph or amir)

### Lineage

**Ancestors**:
A person's parents and the earlier generations reached through either parent's
recorded parentage.
_Avoid_: Paternal lineage (when both sides are meant)

**Paternal lineage**:
The chain consisting of a person's father, their father's father, and so on.
This is the specific meaning intended by the Nasab option in graph exploration.
The action still restores from a saved URL, but has no button while its future
is undecided.
_Avoid_: Ancestors (when only the father-to-father chain is meant)

**Descendants**:
A person's children and the later generations reached through their children's
recorded parentage.

### Historical evidence

**Historical source**:
A historical work used as evidence for information about an entity,
including the edition consulted.

**Digital host**:
A website that makes a historical source available to read. Shamela is the only
one this project extracts from.

**Historical claim**:
An assertion about an entity or a recorded relationship that can be
supported or challenged by evidence.

**Citation**:
A meaningful selection from one source passage connecting a historical claim to
the exact source location used. Formatting boundaries such as a page turn do not
make separate citations, while genuinely distinct or competing evidence does.

**Source account**:
The complete entry about an entity in a particular work and edition,
recorded as the span of pages it runs over. Different works can provide separate
source accounts of the same subject.
_Avoid_: Entry text, subject pages

**Source page**:
One printed page of an edition, held once and belonging to its volume rather
than to any entry, with the editorial notes printed on it kept attributable to
their authors. Two entries meeting inside a page both span it.
_Avoid_: Account page

**Passage**:
One paragraph of a source page, addressed by its position in that page and
citable on its own.
_Avoid_: Excerpt, fragment, anchor

**Seam**:
The point where a value's text passes from one passage to the next, as when a
name opens in a chapter heading and its lineage runs on into the first
paragraph. The only edit a quoted value may make there is the one the book makes
itself between father and son: a sentence-initial `ابْنِ` is written `بنِ`.

**Quoted value**:
A text value in the catalog that reads exactly as the cited passages print it,
with its vowel marks, and differs from them only by dropping the entry number,
collection marks, footnote markers and closing full stop, by clipping to the
one contiguous span the value needs, and by the seam edit. It is never stitched
from separate clips.
_Avoid_: Verbatim value, vocalized value

**Virtue**:
One recorded virtue of a person: a single entry in the exact wording of one
speaker, backed by its own claim. A person has a list of them.
_Avoid_: Virtues paragraph, manqaba text

**Speaker**:
Whoever the words of a virtue are. It is al-Dhahabi when he narrates or reports
a named person's verdict in his own sentence; otherwise it is the named person
whose own words the virtue quotes. Never left unnamed.

**Known name**:
The name a subject is called by, taken as a clipped span of the chapter heading
(`أَبُو عُبَيْدَةَ بنُ الجَرَّاحِ`), as distinct from the full name that follows
the personal name and its lineage.

**Unread stretch**:
Pages of a volume that have not been transcribed, as distinct from page numbers
the edition itself never printed.
_Avoid_: Gap, missing pages

**Focal subject**:
The entity whose source account defines the scope of a review batch.
Supporting subjects and relationships may be included when its account requires
them.

**Review batch**:
A group of proposed historical data changes and their evidence centered on one
focal subject. It may include supporting subjects and relationships needed to
make that subject's change coherent.

**Review status**:
The stage of editorial checking recorded for historical information, shown to
readers independently of whether that information is publicly available.

**Canonical historical record**:
The subject value or relationship Namaq currently selects for presentation.
New selections trace to historical claims even when other claims disagree.
_Avoid_: Historical truth, source text

**Legacy historical record**:
Structured historical information retained from before source-backed authoring,
with no recorded evidence and no claim of review until it is researched later.
_Avoid_: Canonical evidence, verified data

**Source-backed change**:
An addition or change to a canonical historical record that identifies the
historical claims and citations supporting it.
_Avoid_: Sourced file, database edit

**Evidence role**:
How a cited passage bears on a historical claim: direct evidence, a transmitted
report, a synthesis, or editorial analysis. It describes the passage, not the
digital host or the work as a whole.
_Avoid_: Source quality, website type

**Entry**:
One biography in a book, as the book prints it. The model's record of an entry
is a unit. Older batch files call the same thing an account.
_Avoid_: Account (in new writing)

**Not modeled**:
A sentence of an entry that no field covers. It is listed, never hidden, and it
never fails a check. A date sentence is listed as not modeled until the time
layer reads it, tagged `time-layer:waiting` or, when the reader cannot read it,
`time-layer:unreadable`.

**Unresolved name**:
A name the book itself cannot tie to one person. It stays text, is highlighted,
and never becomes a graph node.

### People and search

**Graph-only person**:
A person present in the relationship graph with no PostgreSQL profile row --
findable by name and explorable like any other person, but with no profile
page to view, since there is no profile content recorded for them. Deep
lineage-only ancestors are the common case.
_Avoid_: Profile-less person, unverified person (both imply something is
missing or wrong, rather than simply not yet recorded)

### Hadith

**Isnad**:
The chain of tellers a hadith comes by, from the Companion at its head to the
collector who wrote it down. A hadith with two chains has two isnads that meet
at the person they share.
_Avoid_: Chain (the data structure that stores it), sanad

**Matn**:
The text of a hadith after its isnad: the words reported, with any conversation
inside them.
_Avoid_: Body, content

**Isnad diagram**:
A picture of an isnad as people joined by arrows that point from the one who
told to the one who heard, each arrow labelled with the wording of the telling.

**Role in a hadith**:
Why a person belongs to a hadith: they are in its isnad, they speak in it, or
they are only mentioned in its matn. A person with a profile lists the hadith
they have a role in, naming the role.
_Avoid_: Narrates (it covers only one of the three)

**Compiler's remark**:
A sentence the collector adds after a hadith in his own voice. It belongs to
the entry and is not part of the hadith or its isnad.

### Time

**Printed date**:
A year, month or day exactly as the book prints it, read from its quote. A number stored
beside the quote must equal what the quote says. Nothing is converted or worked out from
it.
_Avoid_: Computed date, converted date

**Ordering constraint**:
A cited statement that one event came before another, kept as a record between the two
events and not as part of any person's profile.
_Avoid_: Relative date (it names the idea, not the record)

**Derived interval**:
The span an undated event is placed in, worked out from its ordering constraints and the
dated events around them. It is shown as approximate, with both premise events, and is
never read as a date.
_Avoid_: Estimated date

**Order disputed**:
A flag worked out from the records, not an assertion status: an event whose sources give
ordering constraints or years that cannot all hold. Every reading is kept and shown, and
the event is not placed.

### Events and expeditions

**Engagement**:
What kind of military undertaking a battle row records: a ghazwah (one the
Prophet joined in person), a sariyyah (a detachment he sent without going
himself), or a battle proper. The events page filters on it alongside plain
events.
_Avoid_: Node type or subject kind (those say whether something is a battle or an
event at all, not which sort of battle it was)

### Quizzes

**Question**:
One approved multiple-choice item: its Arabic prompt, subject, choices, correct
answer, and supporting evidence. A quiz is a selection of questions.
_Avoid_: Quiz question candidate, quiz (a quiz is several questions)

**Question candidate**:
A complete generated Arabic question, including its prompt, choices, correct
answer, and evidence, awaiting an agent's editorial decision.
_Avoid_: Question (only approved candidates become questions)

**Reviewed question bank**:
The file-authored inventory of pending, approved, rejected, and retired question
candidates, projected into PostgreSQL for the app. A quiz samples approved
questions; rejected candidates remain recorded with a reason.
_Avoid_: Quiz cache, generated quiz

**Question review decision**:
An agent's editorial approval or rejection of one exact candidate, including
its Arabic prompt, choice set, correct answer, and evidence.
_Avoid_: Historical review status, source review

**Question family**:
One shape of quiz question -- which historical claims can answer it, and what
a choice looks like (a person, a battle, a title, a year, an ayah). Distinct
from a single generated question, the way a template is distinct from what it
produces.
_Avoid_: Question type, category (both read as a property of one question
rather than the shape a whole class of questions shares)

**Distractor**:
A wrong choice offered beside a quiz question's correct answer. Drawn from
another eligible claim of the same family, and never true for the question's
own subject, however that value is dispute-scored.
_Avoid_: Wrong answer, decoy (imprecise about where it comes from)

**Gender-constrained question**:
A question whose wording requires its answer to be male or female. Every person
choice in that question has the required recorded sex; gender-neutral questions
do not impose this constraint.

**Quiz reference**:
The single citation a quiz surface presents for an answer. It shows the cited
excerpt in an overlay and links onward to the same passage in the person's
source reader; other supporting citations remain part of the historical claim.
_Avoid_: Evidence set (the complete support may contain several citations)

### Shared ayah openings

**Shared opening**:
The first two words shared by at least two ayat, allowing equivalent spellings,
diacritic differences, and an initial conjunction as identified by its morphology.
Corresponding words must also have the same root, or both have no root.
A shared initial الحروف المقطعة sequence is also a shared opening, even when
it is one word.

**Chapter opening family**:
A named collection of chapter openings, such as الحواميم or المسبحات, whose
membership can span different opening words or letter sequences.

**Shared phrase**:
An opening or a longer sequence of words shared from the start of at least two
ayat under the same wording and root conditions. A phrase can contain several
smaller groups of ayat; rootless particles match by wording alone.

**Inside phrase**:
A consecutive run shared by at least two ayat, with at least one occurrence
inside an ayah. Two-word runs require roots on both words; runs of three or
more may include rootless words. Matching uses the shared word rule with
hamza-seat equivalence. A longer containing run shared by exactly the same
ayat replaces the shorter run.

**Phrase occurrence**:
An ayah reference and the word offsets where an inside phrase begins and ends.
Different occurrences can belong to the same ayah.

**Phrase tree**:
The existing multiple-start tree presentation anchored on an inside phrase.
Whole prefixes join the shared phrase and its continuations branch left.
An occurrence starting at the first word shows the preceding ayah as its
starting branch. The surrounding-ayat control adds one earlier ayah to that
branch where available. Before al-Fatiha, context wraps to the end of an-Nas,
with the basmala kept between the end and the opening الحمد لله.

**Opening entry**:
A group of ayat cut from an opening's tree for browsing together. An opening may
contain several entries; a searchable shared phrase need not be one entry.
_Avoid_: Opening (the broader group), search result (a shared phrase)

### Party quiz

**Party**:
A quiz that several players take together, each on their own device, answering
the same questions in the same order. A party lasts from its creation until its
final leaderboard, and Namaq keeps nothing about it afterwards.
_Avoid_: Room, lobby (the lobby is one stage of a party), multiplayer quiz

**Party code**:
The number that names a party while it is open. The host shares it as the
number, a link or a QR code, and players join with it.
_Avoid_: Room code, PIN

**Host**:
The player who created the party, or whoever took over when that player left.
The host also plays. Only the host changes the party's settings, removes a
player in the lobby, starts the party and moves on to the next question.
_Avoid_: Admin, owner

**Player**:
Anyone in a party, the host included, known only by the name they typed. Names
are unique within a party. A device that drops out rejoins as the same player
with its score.
_Avoid_: User (players have no account), guest

**Lobby**:
The stage before the host starts the party. Players join, see the settings the
host chooses without being able to change them, and mark themselves ready. No
new player can join once the host starts the party.

**Ready**:
A player's signal in the lobby that they are waiting to start. The host can
start before everyone is ready, after confirming.

**Reveal**:
The moment a question's correct answer and each player's result are shown to
the whole party. It happens when every player has submitted or the question's
timer runs out, never earlier. A player who has not submitted by then scores
nothing on that question.
_Avoid_: Result (one player's outcome on a question)

**Leaderboard**:
The players ranked by total score, shown after every reveal and at the end of
the party. A party grades answers as a quiz taken alone does and gives ten
points for each thing asked that is right: each leaf of a tree, each blank, each
written word, or a choice question. A right answer given after the player
opened «ابحث عن الجواب» earns five instead (owner, 2026-11-19). There is no
speed bonus.
