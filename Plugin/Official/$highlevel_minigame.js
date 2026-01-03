
/*--------------------------------------------------------------------------
  
  SRPG StudioをSRPG以外の作成で使用する例です。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2018/06/13 公開
  
--------------------------------------------------------------------------*/

var GameMasterResult = {
	NONE: 0,
	WIN: 1,
	LOSE: 2
};

// GameMasterからPlayerFigureまでが、ブロック崩しに関するコード
var GameMaster = {
	_blockArray: null,
	_player: null,
	_ball: null,
	_exitCode: 0,
	
	setup: function() {
		this._blockArray = [];
		this._player = createObject(PlayerFigure);
		this._ball = createObject(BallFigure);
		
		this._exitCode = GameMasterResult.NONE;
		
		this._player.initPos();
		this._initBlockPos();
	},
	
	startGame: function() {
		this._ball.startMove();
	},
	
	move: function() {
		var i;
		var count = this._blockArray.length;
		
		if (this._exitCode !== GameMasterResult.NONE) {
			return;
		}
		
		// ボールが画面下にタッチしたか調べる
		if (this._checkArea()) {
			this._exitCode = GameMasterResult.LOSE;
			return;
		}
		
		// ボールとブロックの衝突を調べる。
		// 全てのブロックを消した場合はTRUEが返る。
		if (this._checkBlock()) {
			this._exitCode = GameMasterResult.WIN;
			return;
		}
		
		// ボールとプレイヤーの衝突を調べる
		this._checkPlayer();
		
		for (i = 0; i < count; i++) {
			this._blockArray[i].move();
		}
		
		this._player.move();
		this._ball.move();
	},
	
	draw: function() {
		var i;
		var count = this._blockArray.length;
		
		for (i = 0; i < count; i++) {
			this._blockArray[i].draw();
		}
		
		this._player.draw();
		this._ball.draw();
	},
	
	getExitCode: function() {
		return this._exitCode;
	},
	
	_checkArea: function() {
		var rect = this._ball.getRect();
		
		return rect.bottom > root.getGameAreaHeight();
	},
	
	_checkBlock: function() {
		var i, obj;
		var count = this._blockArray.length;
		
		for (i = 0; i < count; i++) {
			obj = this._blockArray[i];
			if (!obj.isVisible()) {
				continue;
			}
			
			if (this._ball.isCollision(obj.getRect())) {
				obj.setVisible(false);
				obj.playCollisionSound();
				this._ball.changeVertDirection();
			}
		}
		
		for (i = 0; i < count; i++) {
			obj = this._blockArray[i];
			if (obj.isVisible()) {
				return false;
			}
		}
		return true;
	},
	
	_checkPlayer: function() {
		var index = -1;
		var rect1, rect2, rect3;
		var rect = this._player.getRect();
		var dx = Math.floor(this._player.getWidth() / 3);
		
		rect1 = this._copyRect(rect);
		rect1.right = rect.left + dx;
		
		rect2 = this._copyRect(rect);
		rect2.left = rect.left + dx;
		rect2.right = rect.right - dx;
		
		rect3 = this._copyRect(rect);
		rect3.left = rect.right - dx;
		
		if (this._ball.isCollision(rect1)) {
			index = 0;
		}
		else if (this._ball.isCollision(rect2)) {
			index = 1;
		}
		else if (this._ball.isCollision(rect3)) {
			index = 2;
		}
		
		if (index !== -1) {
			this._ball.changeHorzDirection(index);
			this._ball.changeVertDirection();
			this._player.playCollisionSound();
			return true;
		}
		
		return false;
	},
	
	_copyRect: function(rect) {
		var obj = {};
		
		obj.left = rect.left;
		obj.top = rect.top;
		obj.right = rect.right;
		obj.bottom = rect.bottom;
		
		return obj;
	},
	
	_initBlockPos: function() {
		var i, x, y, xStart, obj;
		var xSpace = 23;
		var ySpace = 14;
		var half = Math.floor(root.getGameAreaWidth() / (BlockFigure.getWidth() + xSpace));
		var count = half * 2;
		
		xStart = root.getGameAreaWidth() - (half * (BlockFigure.getWidth() + xSpace)) + xSpace;
		xStart = Math.floor(xStart / 2);
		
		for (i = 0; i < count; i++) {
			obj = createObject(BlockFigure);
			
			x = i < half ? i : i - half;
			y = i < half ? 0 : 1;
			
			x *= obj.getWidth() + xSpace;
			y *= obj.getHeight() + ySpace;
			
			x += xStart;
			y += ySpace;
			obj.setPos(x, y);
			obj.setVisible(true);
			this._blockArray.push(obj);
		}
	}
};

var BaseFigure = defineObject(BaseObject,
{
	_x: 0,
	_y: 0,
	_isVisible: false,
	
	setVisible: function(isVisible) {
		this._isVisible = isVisible;
	},
	
	isVisible: function() {
		return this._isVisible;
	},
	
	setPos: function(x, y) {
		this._x = x;
		this._y = y;
	},
	
	getX: function() {
		return this._x;
	},
	
	getY: function() {
		return this._y;
	},
	
	getWidth: function() {
		return 0;
	},
	
	getRect: function() {
		var rect = {};
		
		rect.left = this._x;
		rect.top = this._y;
		rect.right = this._x + this.getWidth();
		rect.bottom = this._y + this.getHeight();
		
		return rect;
	},
	
	isCollision: function(target) {
		var rect = this.getRect();
		
		if (this._isCollisionX(rect.left, target)) {
			if (this._isCollisionY(rect.top, target)) {
				return true;
			}
			
			if (this._isCollisionY(rect.bottom, target)) {
				return true;
			}
		}
		
		if (this._isCollisionX(rect.right, target)) {		
			if (this._isCollisionY(rect.top, target)) {
				return true;
			}
			
			if (this._isCollisionY(rect.bottom, target)) {
				return true;
			}
		}
		
		return false;
	},
	
	_isCollisionX: function(x, target) {
		return x > target.left && x < target.right;
	},
	
	_isCollisionY: function(y, target) {
		return y > target.top && y < target.bottom;
	}
}
);

var BlockFigure = defineObject(BaseFigure,
{
	move: function() {
	},
	
	draw: function() {
		var canvas = root.getGraphicsManager().getCanvas();
		
		if (!this.isVisible()) {
			return;
		}
		
		canvas.setFillColor(this._getColor(), 255);
		canvas.drawRectangle(this._x, this._y, this.getWidth(), this.getHeight());
	},
	
	getWidth: function() {
		return 100;
	},
	
	getHeight: function() {
		return 26;
	},
	
	playCollisionSound: function() {
		MediaControl.soundDirect('damage');
	},
	
	_getColor: function() {
		return 0x808080;
	}
}
);

var BallFigure = defineObject(BaseFigure,
{
	_isLeftSide : false,
	_isTopSide: false,
	
	startMove: function(type) {
		var n = Math.floor(Math.random() * 10);
		var x = Math.floor(Math.random() * 10);
		var y = 110;
		
		this.setPos((x * 60) + 40, y);
		this.setVisible(true);
		
		this._isLeftSide = n < 5;
	},
	
	move: function() {
		var isCollision = false;
		
		if (this._isLeftSide) {
			this._x -= this._getPixel();
		}
		else {
			this._x += this._getPixel();
		}
		
		if (this._isTopSide) {
			this._y -= this._getPixel();
		}
		else {
			this._y += this._getPixel();
		}
		
		if (this._x < 0) {
			this._x = 0;
			this._isLeftSide = !this._isLeftSide;
			isCollision = true;
		}
		else if (this._x > root.getGameAreaWidth() - this.getWidth()) {
			this._x = root.getGameAreaWidth() - this.getWidth();
			this._isLeftSide = !this._lsLeftSide;
			isCollision = true;
		}
		else if (this._y < 0) {
			this._y = 0;
			this._isTopSide = !this._isTopSide;
			isCollision = true;
		}
		
		if (isCollision) {
			this.playCollisionSound();
		}
	},
	
	draw: function() {
		var canvas = root.getGraphicsManager().getCanvas();
		
		if (!this.isVisible()) {
			return;
		}
		
		canvas.setFillColor(this._getColor(), 255);
		canvas.drawEllipse(this._x, this._y, this.getWidth(), this.getHeight());
	},
	
	getWidth: function() {
		return 30;
	},
	
	getHeight: function() {
		return 30;
	},
	
	changeHorzDirection: function(index) {
		if (index === 0 && !this._isLeftSide) {
			this._isLeftSide = !this._isLeftSide;
		}
		else if (index === 2 && this._isLeftSide) {
			this._isLeftSide = !this._isLeftSide;
		}
	},
	
	changeVertDirection: function() {
		this._isTopSide = !this._isTopSide;
	},
	
	playCollisionSound: function() {
	},
	
	_getColor: function() {
		return 0xffff00;
	},
	
	_getPixel: function() {
		return DataConfig.isHighResolution() ? 5 : 4;
	}
}
);
	
var PlayerFigure = defineObject(BaseFigure,
{
	initPos: function() {
		var x = Math.floor(root.getGameAreaWidth() / 2) - Math.floor(this.getWidth() / 2);
		var y = root.getGameAreaHeight() - this.getHeight();
		
		this.setPos(x, y);
		this.setVisible(true);
	},
	
	move: function() {
		if (InputControl.isInputState(InputType.LEFT)) {
			this._x -= this._getPixel();
		}
		else if (InputControl.isInputState(InputType.RIGHT)) {
			this._x += this._getPixel();
		}
		
		if (this._x < 0) {
			this._x = 0;
		}
		else if (this._x > root.getGameAreaWidth() - this.getWidth()) {
			this._x = root.getGameAreaWidth() - this.getWidth();
		}
	},
	
	draw: function() {
		var canvas = root.getGraphicsManager().getCanvas();
		
		canvas.setFillColor(this._getColor(), 255);
		canvas.drawRectangle(this._x, this._y, this.getWidth(), this.getHeight());
	},
	
	getWidth: function() {
		return 120;
	},
	
	getHeight: function() {
		return 24;
	},
	
	playCollisionSound: function() {
		MediaControl.soundDirect('commandcursor');
	},
	
	_getColor: function() {
		return 0xffffff;
	},
	
	_getPixel: function() {
		return 8;
	}
}
);


//--------------------------------------------------------------------


// テストプレイ時はTitleSceneが使用され、マップテスト時はBattleSetupSceneが使用される。
// initializeMetaSessionやnewGameはSRPGを作る上での仕組みであるため、
// 必ず呼ぶべきものではない。
// つまり、TitleSceneやBattleSetupSceneでGameMasterを使用しても問題ない。
var TitleScene = defineObject(BaseScene,
{
	setSceneData: function() {
	},
	
	moveSceneCycle: function() {
		// TITLE→BATTLESETUP→FREEという仕組みに準じるのであれば、以下コードは必須になる
		root.getSceneController().initializeMetaSession(root.getBaseData().getDifficultyList().getData(0));
		root.getSceneController().newGame();
		return MoveResult.END;
	},
	
	drawSceneCycle: function() {
	}
}
);

var BattleSetupScene = defineObject(BaseScene,
{
	setSceneData: function() {
		// root.getCurrentSession().setMapState(MapStateType.DRAWMAP, false);
		root.getCurrentSession().setMapState(MapStateType.DRAWUNIT, false);
	},
	
	moveSceneCycle: function() {
		// 戦闘(ゲーム)はBATTLESETUPではなくFREEで行うべきと考えるならば、以下コードは必須になる
		root.changeScene(SceneType.FREE);
		return MoveResult.END;
	},
	
	drawSceneCycle: function() {
	}
}
);

var FreeAreaScene = defineObject(BaseScene,
{
	setSceneData: function() {
		GameMaster.setup();
		GameMaster.startGame();
		this._playGameMusic();
	},
	
	moveSceneCycle: function() {
		var code;
		
		GameMaster.move();
		
		code = GameMaster.getExitCode();
		if (code === GameMasterResult.WIN) {
			this._exitGame(true);
		}
		else if (code === GameMasterResult.LOSE) {
			this._exitGame(false);
		}
		
		return MoveResult.CONTINUE;
	},
	
	drawSceneCycle: function() {
		GameMaster.draw();
	},
	
	isDebugMouseActionAllowed: function() {
		return false;
	},
	
	_exitGame: function(isEnding) {
		var generator = root.getEventGenerator();
		var message = isEnding ? this._getEndingMessage() : this._getGameOverMessage();
		var type = isEnding ? SceneChangeType.ENDING : SceneChangeType.GAMEOVER;
		
		// ゲームオーバーの実装にEventGeneratorを使わなければならないルールはない。
		// どのように実装するかは全くの自由だが、今回は既にあるシステムを使っている。
		generator.messageTerop(message, MessagePos.CENTER, true);
		generator.sceneChange(type);
		generator.execute();
	},
	
	_playGameMusic: function() {
		// MediaControl.musicPlayNew(root.querySoundHandle('titlemusic'));
	},
	
	_getEndingMessage: function() {
		return '勝ちました。';
	},
	
	_getGameOverMessage: function() {
		return '負けました。';
	}
}
);

// 左右キーの押下でメッセージウインドウが消去しないようにする
MessageViewControl._isMessageInput = function() {
	return false;
};
