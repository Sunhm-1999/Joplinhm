# Drawnix boards

Joplin boards are powered by [Drawnix](https://github.com/plait-board/drawnix), an open-source whiteboard that includes mind maps, flowcharts, freehand drawing, images, and an infinite canvas.

Boards are stored as ordinary Joplin notes. The board data lives in a `drawnix` fenced code block in the note body, using the JSON format exported by Drawnix. Synchronisation, encryption, backups, note history, and search work on board notes like they do on other notes.

## Creating a board

Select a notebook, then choose **Tools → Create Drawnix board**.

The editor provides Drawnix's own toolbars for adding mind maps, shapes, arrows, text, images, and freehand strokes. It also includes Drawnix's export and import actions for standalone `.drawnix` files.

## Style panel

The fixed **Style** panel on the right mirrors the canvas theme and the selected mind map node:

- Choose one of six themes: Default, Colorful, Soft, Retro, Dark, or Starry.
- Select a mind map node to edit its fill, border, text color, font size, branch color, branch width, and node shape. With several nodes selected, the settings apply to all of them.
- Theme and node style changes are saved with the board automatically.

The floating toolbar shown next to a selected node remains available for quick color and link edits.

## Switching to Markdown

Use the eye button in the note toolbar, or the **Toggle Drawnix / Markdown view** command, to edit the underlying document as text. The JSON can be fixed manually if a board fails to load.

## Storage format

````
```drawnix
{
	"type": "drawnix",
	"version": 1,
	"source": "web",
	"elements": [],
	"viewport": { "zoom": 1 }
}
```
````

Drawnix is copyright its contributors and is used under the MIT License.
