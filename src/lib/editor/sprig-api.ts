export interface SprigApiEntry {
	name: string
	signature: string
	description: string
	/** CodeMirror snippet used when the completion is accepted */
	snippet: string
	kind: 'function' | 'template'
}

const fn = (name: string, signature: string, description: string, snippet: string): SprigApiEntry =>
	({ name, signature, description, snippet, kind: 'function' })

export const sprigApi: SprigApiEntry[] = [
	{ name: 'bitmap', signature: 'bitmap`...`', description: 'A 16×16 sprite. Click the bitmap button in the code to draw it.', snippet: 'bitmap`.`', kind: 'template' },
	{ name: 'map', signature: 'map`...`', description: 'A level layout. Click the map button in the code to edit it.', snippet: 'map`\n...\n...\n...`', kind: 'template' },
	{ name: 'tune', signature: 'tune`...`', description: 'A melody or sound effect. Click the tune button in the code to compose it.', snippet: 'tune`\n500`', kind: 'template' },
	{ name: 'color', signature: 'color`3`', description: 'A palette color, for use with addText.', snippet: 'color`3`', kind: 'template' },

	fn('setLegend', 'setLegend(...[key, bitmap])', 'Tell Sprig which sprites exist. Keys must be one character; earlier sprites are drawn on top.', 'setLegend(\n\t[ ${player}, bitmap`.` ]\n)'),
	fn('setBackground', 'setBackground(type)', 'Tile a sprite across the background of the game.', 'setBackground(${type})'),
	fn('setMap', 'setMap(level)', 'Clear the game and load a level.', 'setMap(${level})'),
	fn('setSolids', 'setSolids(types)', 'Sprites that cannot overlap each other.', 'setSolids([ ${player} ])'),
	fn('setPushables', 'setPushables({ [type]: types })', 'Which sprites each sprite can push. Everything listed must also be solid.', 'setPushables({\n\t[ ${player} ]: [ ${box} ]\n})'),
	fn('width', 'width()', 'Width of the current map, in tiles.', 'width()'),
	fn('height', 'height()', 'Height of the current map, in tiles.', 'height()'),

	fn('onInput', 'onInput(key, callback)', 'Run code when a button is pressed. Keys: w, a, s, d, i, j, k, l.', 'onInput("${w}", () => {\n\t${}\n})'),
	fn('afterInput', 'afterInput(callback)', 'Run code after every button press has been handled.', 'afterInput(() => {\n\t${}\n})'),

	fn('getFirst', 'getFirst(type)', 'The first sprite of a type.', 'getFirst(${type})'),
	fn('getAll', 'getAll(type?)', 'All sprites of a type, or every sprite if no type is given.', 'getAll(${type})'),
	fn('getTile', 'getTile(x, y)', 'The sprites in one tile.', 'getTile(${x}, ${y})'),
	fn('getGrid', 'getGrid()', 'The sprites in every tile, row by row.', 'getGrid()'),
	fn('tilesWith', 'tilesWith(...types)', 'Tiles that contain all of the given types.', 'tilesWith(${type})'),
	fn('addSprite', 'addSprite(x, y, type)', 'Create a sprite.', 'addSprite(${x}, ${y}, ${type})'),
	fn('clearTile', 'clearTile(x, y)', 'Remove every sprite from a tile.', 'clearTile(${x}, ${y})'),

	fn('addText', 'addText(text, { x, y, color })', 'Draw text on the screen.', 'addText("${text}", { x: ${1:1}, y: ${2:1}, color: color`3` })'),
	fn('clearText', 'clearText()', 'Remove all text from the screen.', 'clearText()'),
	fn('playTune', 'playTune(tune, times?)', 'Play a tune. Pass Infinity to loop it. Returns { end(), isPlaying() }.', 'playTune(${melody})')
]

export const sprigApiByName = new Map(sprigApi.map(entry => [entry.name, entry]))

export const spriteProperties = [
	{ name: 'x', detail: 'number', description: 'Column of the sprite. Assign to move it.' },
	{ name: 'y', detail: 'number', description: 'Row of the sprite. Assign to move it.' },
	{ name: 'type', detail: 'string', description: 'Sprite key. Assign to change how it looks and collides.' },
	{ name: 'dx', detail: 'number', description: 'How far the sprite moved horizontally during this input.' },
	{ name: 'dy', detail: 'number', description: 'How far the sprite moved vertically during this input.' },
	{ name: 'remove', detail: '()', description: 'Remove the sprite from the map.' }
]
