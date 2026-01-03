
/*--------------------------------------------------------------------------
  
  コンフィグ画面に「移動ポイントの表示」という項目を追加します。
  
  使用方法:
  データ設定/コンフィグ/スクリプト/環境パラメータに
  {movePointVisible: 0}のように設定します。
  設定していない場合は既定でオフになります。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2018/01/06 _pushMoveメソッドの実装ミスを修正
  2015/08/18 root.getMetaSession().globalからroot.getExternalData().envに変更
  2015/04/28 _pushMoveメソッドの実装ミスを修正
  2015/04/08 公開
  
--------------------------------------------------------------------------*/

(function() {

var alias1 = ConfigWindow._configureConfigItem;
ConfigWindow._configureConfigItem = function(groupArray) {
	alias1.call(this, groupArray);
	
	groupArray.appendObject(ConfigItem.MovePointVisible);
};

ConfigItem.MovePointVisible = defineObject(BaseConfigtItem,
{
	selectFlag: function(index) {
		root.getExternalData().env.movePointVisible = index;
	},
	
	getFlagValue: function() {
		if (typeof root.getExternalData().env.movePointVisible !== 'number') {
			return 1;
		}
	
		return root.getExternalData().env.movePointVisible;
	},
	
	getFlagCount: function() {
		return 2;
	},
	
	getConfigItemTitle: function() {
		return '移動ポイントの表示';
	},
	
	getConfigItemDescription: function() {
		return 'ユニットの移動時に数値を表示します。';
	}
}
);

var alias2 = AutoActionBuilder._pushMove;
AutoActionBuilder._pushMove = function(unit, autoActionArray, combination) {
	var obj;
	
	if (root.getExternalData().env.movePointVisible === 0) {
		obj = createObject(MovePointAutoAction);
		obj.setAutoActionInfo(unit, combination);
		autoActionArray.push(obj);
	}

	alias2.call(this, unit, autoActionArray, combination);
};

var MovePointAutoAction = defineObject(BaseAutoAction,
{
	_unit: null,
	_cource: null,
	_waitCounter: null,
	_simulator: null,
	
	setAutoActionInfo: function(unit, combination) {
		this._unit = unit;
		this._cource = combination.cource;
		this._waitCounter = createObject(CycleCounter);
		this._simulator = null;
	},
	
	enterAutoAction: function() {
		var isSkipMode = this.isSkipMode();
		
		if (isSkipMode) {
			return EnterResult.NOTENTER;
		}
		
		this._simulator = root.getCurrentSession().createMapSimulator();
		this._simulator.startSimulation(this._unit, ParamBonus.getMov(this._unit));
		
		this._waitCounter.setCounterInfo(20, 1);
		
		return EnterResult.OK;
	},
	
	moveAutoAction: function() {
		if (this._waitCounter.moveCycleCounter() !== MoveResult.CONTINUE) {
			return MoveResult.END;
		}
		
		return MoveResult.CONTINUE;
	},
	
	drawAutoAction: function() {
		var i, x, y, movePoint;
		var count = CurrentMap.getSize();
		
		for (i = 0; i < count; i++) {
			x = (CurrentMap.getX(i) * GraphicsFormat.MAPCHIP_WIDTH) - root.getCurrentSession().getScrollPixelX();
			y = (CurrentMap.getY(i) * GraphicsFormat.MAPCHIP_HEIGHT) - root.getCurrentSession().getScrollPixelY();
			movePoint = this._simulator.getSimulationMovePoint(i);
			
			if (movePoint !== AIValue.MAX_MOVE) {
				NumberRenderer.drawNumber(x + 10, y, movePoint);
			}
		}
	}
}
);

})();
