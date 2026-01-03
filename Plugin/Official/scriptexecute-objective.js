
/*--------------------------------------------------------------------------
  
  勝利条件を画面中央に表示するイベントコマンドを実装します。
  
  使用方法:
  イベントコマンドの「スクリプトの実行」の「オブジェクト名」に、
  
  Official_ObjectiveEventCommandを
  
  のように記述します。
  テキスト領域に
  
  {name: '敵の全滅'}
  
  のように記述します。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2015/04/08 公開
  
--------------------------------------------------------------------------*/

(function() {

var alias1 = ScriptExecuteEventCommand._configureOriginalEventCommand;
ScriptExecuteEventCommand._configureOriginalEventCommand = function(groupArray) {
	alias1.call(this, groupArray);
	
	groupArray.appendObject(ObjectiveEventCommand);
};

var ObjectiveEventCommand = defineObject(BaseEventCommand, 
{
	_objectiveName: null,

	enterEventCommandCycle: function() {
		this._prepareEventCommandMemberData();
	
		if (!this._checkEventCommand()) {
			return EnterResult.NOTENTER;
		}
		
		return this._completeEventCommandMemberData();
	},
	
	moveEventCommandCycle: function() {
		if (InputControl.isSelectAction()) {
			return MoveResult.END;
		}
		
		return MoveResult.CONTINUE;
	},
	
	drawEventCommandCycle: function() {
		var textui = this._getTextUI();
		var pic = textui.getUIImage();
		var pos = this._getBasePos();
		
		if (pic !== null) {
			pic.draw(pos.x, pos.y);
		}
		
		this._drawFirst();
		this._drawSecond();
	},
	
	getEventCommmandName: function() {
		return 'Official_ObjectiveEventCommand';
	},
	
	_prepareEventCommandMemberData: function() {
	},
	
	_checkEventCommand: function() {
		return this.isEventCommandContinue();
	},
	
	_completeEventCommandMemberData: function() {
		var session = root.getCurrentSession();
		
		if (session === null) {
			return EnterResult.NOTENTER;
		}
		
		this._prepareShowString();
		
		return EnterResult.OK;
	},
	
	_drawFirst: function() {
		var x, width;
		var title = StringTable.Objective_Victory;
		var pos = this._getBasePos();
		var textui = this._getSubTextUI();
		var color = textui.getColor();
		var font = textui.getFont();
		
		width = TextRenderer.getTextWidth(title, font);
		x = LayoutControl.getCenterX(-1, width);
		
		TextRenderer.drawText(x, pos.y + 10, title, -1, color, font);
	},
	
	_drawSecond: function() {
		var x, width;
		var pos = this._getBasePos();
		var textui = this._getTextUI();
		var color = textui.getColor();
		var font = textui.getFont();
		
		width = TextRenderer.getTextWidth(this._objectiveName, font);
		x = LayoutControl.getCenterX(-1, width);
		TextRenderer.drawText(x, pos.y + 38, this._objectiveName, -1, color, font);
	},
	
	_prepareShowString: function() {
		var mapInfo = root.getCurrentSession().getCurrentMapInfo();
		var arg = root.getEventCommandObject().getEventCommandArgument();
		
		if (typeof arg.name === 'string') {
			this._objectiveName = arg.name;
		}
		else {
			this._objectiveName = mapInfo.getVictoryCondition(0);
		}
	},
	
	_getTextUI: function() {
		return root.queryTextUI('chapter_frame');
	},
	
	_getSubTextUI: function() {
		return root.queryTextUI('default_window');
	},
	
	_getBasePos: function() {
		var x = LayoutControl.getCenterX(-1, UIFormat.SCREENFRAME_WIDTH);
		var y = LayoutControl.getCenterY(-1, UIFormat.SCREENFRAME_HEIGHT);
		
		return createPos(x, y);
	}
}
);

})();
