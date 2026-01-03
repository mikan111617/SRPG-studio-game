
/*--------------------------------------------------------------------------
  
　アイテム：松明

■概要
　松明型の照明アイテム（使用した場合に使用者の視界が広がり、ターン経過毎に視界が１ずつ減少する）を実装します。

■使用法
　アイテム種類：カスタムでアイテムを作成し、キーワードに「Taimatu」を入れて下さい。
　またカスタムパラメータに{sightEnd:XX} (XXは数値)を入れて下さい。

　このアイテムを使用したユニットはカスタムパラメータに{sightEnd:XX} で指定した数値分だけ視界が広くなります。
　この一時視界はターン経過で１ずつ減少します。

　なお、松明型照明アイテムは範囲の設定が単体でないと動作しません（指定範囲、全域の場合は使用出来ません）


修正内容
22/09/11　新規作成
22/09/11b イベントで松明を使用した時、イベント終了まで視界が変化しないバグを修正
          ターン開始イベントで松明を使用した時、直後に視界が１減ってしまうバグを修正


■対応バージョン
　SRPG Studio Version:1.267


■規約
・利用はSRPG Studioを使ったゲームに限ります。
・商用・非商用問いません。フリーです。
・加工等、問題ありません。どんどん改造してください。
・クレジット明記無し　OK
・再配布、転載　OK
・wiki掲載　OK
・SRPG Studio利用規約は遵守してください。
  
--------------------------------------------------------------------------*/


(function () {

//--------------------------------------
// 設定
//--------------------------------------
StringTable.ItemInfoTaimatu = '松明';		// アイテムヘルプを参照した時のアイテム種別（回復アイテム、などの表記部分）




//--------------------------------------
// 以下プログラム
//--------------------------------------

//--------------------------------
// ItemPackageControlクラス
//--------------------------------
var alias8= ItemPackageControl.getCustomItemSelectionObject;
ItemPackageControl.getCustomItemSelectionObject = function (item, keyword) {
		if (keyword === 'Taimatu') {
			return TaimatuItemSelection;
		}
		return alias8.call(this, item, keyword);
};


var alias9 = ItemPackageControl.getCustomItemUseObject;
ItemPackageControl.getCustomItemUseObject = function (item, keyword) {
		if (keyword === 'Taimatu') {
			return TaimatuItemUse;
		}
		return alias9.call(this, item, keyword);
};


var alias10 = ItemPackageControl.getCustomItemInfoObject;
ItemPackageControl.getCustomItemInfoObject = function (item, keyword) {
		if (keyword === 'Taimatu') {
			return TaimatuItemInfo;
		}
		return alias10.call(this, item, keyword);
};


var alias11 = ItemPackageControl.getCustomItemAvailabilityObject;
ItemPackageControl.getCustomItemAvailabilityObject = function (item, keyword) {
		if (keyword === 'Taimatu') {
			return TaimatuItemAvailability;
		}
		return alias11.call(this, item, keyword);
};


var alias12 = ItemPackageControl.getCustomItemAIObject;
ItemPackageControl.getCustomItemAIObject = function (item, keyword) {
		if (keyword === 'Taimatu') {
			return TaimatuItemAI;
		}
		return alias12.call(this, item, keyword);
};




//--------------------------------
// UnitProviderクラス
//--------------------------------
var alias20 = UnitProvider.setupFirstUnit;
UnitProvider.setupFirstUnit= function(unit) {
		alias20.call(this, unit);
		
		unit.custom.tmpsight = 0;
}




//--------------------------------
// TurnChangeMapStartクラス
//--------------------------------
var alias30 = TurnChangeMapStart.doLastAction;
TurnChangeMapStart.doLastAction= function() {
		alias30.call(this);
		
		this.initTmpSight(PlayerList.getSortieList());
		this.initTmpSight(EnemyList.getAliveList());
		this.initTmpSight(AllyList.getAliveList());
}




//--------------------------------
// BaseTurnChangeクラス
//--------------------------------
BaseTurnChange.initTmpSight= function(list) {
		var i, cnt, unit;
		var cnt = list.getCount();
		
		for( i = 0;i < cnt;i++ ) {
			unit = list.getData(i);
			
			if( unit == null ) {
				continue;
			}
			
			unit.custom.tmpsight = 0;
		}
}




//--------------------------------
// TurnChangeStartクラス
//--------------------------------
var alias40 = StateTurnFlowEntry._checkStateTurn;
StateTurnFlowEntry._checkStateTurn= function() {
		var turnType = root.getCurrentSession().getTurnType();
		
		alias40.call(this);
		
		if (turnType === TurnType.PLAYER) {
			this.decTmpSight(PlayerList.getSortieList());
		}
		else if (turnType === TurnType.ENEMY) {
			this.decTmpSight(EnemyList.getAliveList());
		}
		else if (turnType === TurnType.ALLY) {
			this.decTmpSight(AllyList.getAliveList());
		}
}


StateTurnFlowEntry.decTmpSight= function(list) {
		var i, cnt, unit, tmpsight;
		var cnt = list.getCount();
		
		for( i = 0;i < cnt;i++ ) {
			unit = list.getData(i);
			
			if( unit == null ) {
				continue;
			}
			
			tmpsight = unit.custom.tmpsight;
			
			if( typeof tmpsight !== 'number' || tmpsight < 0 ) {
				tmpsight = 0;
			}
			
			if( tmpsight > 0 ) {
				tmpsight--;
			}
			
			unit.custom.tmpsight = tmpsight;
		}
}




//--------------------------------
// DamageControlクラス
//--------------------------------
var alias50 = DamageControl.setDeathState;
DamageControl.setDeathState= function(unit) {
		alias50.call(this, unit);
		
		// 松明によるtmpsightを0にする
		unit.custom.tmpsight = 0;
}




//--------------------------------
// TaimatuItemSelectionクラス
//--------------------------------
//松明アイテムオブジェクト
var TaimatuItemSelection = defineObject(BaseItemSelection,
{
	setInitialSelection: function() {
		var rangeType = this._item.getRangeType();
		
		if (rangeType === SelectionRangeType.SELFONLY) {
			this._isSelection = true;
			return EnterResult.NOTENTER;
		}
		
		// 対象は自身のみとする
		return EnterResult.NOTENTER;
	}
}
);




//--------------------------------
// TaimatuItemUseクラス
//--------------------------------
var ItemTaimatuUseMode = {
	DEST:0,
	DESTANIME: 1,
	END: 2
};

var TaimatuItemUse = defineObject(BaseItemUse,
{
	_itemUseParent: null,
	_targetPos : null,
	_dynamicAnime: null,

	enterMainUseCycle: function (itemUseParent) {
		var targetInfo = itemUseParent.getItemTargetInfo();
		var x;
		var y;
		var item = targetInfo.item;
		var generator;
		var anime;
		var spriteWidth;
		var spriteHeight;
		var chipWidth = GraphicsFormat.MAPCHIP_WIDTH;
		var chipHeight = GraphicsFormat.MAPCHIP_HEIGHT;
		var index;
		
		//索敵マップでなければ、NOTENTER
		if(CurrentMap.getSearchState() === SearchStateType.NOTSEARCH){
			return EnterResult.NOTENTER;
		}
		
		// itemUseParentとtargetPosを保持
		this._itemUseParent = itemUseParent;
		this._targetPos = targetInfo.targetPos;
		
		//targetPosを選択させる(範囲の設定が単体の場合も使用者の位置を基準に座標算出する)
		if (this._targetPos === null || item.getRangeType() === SelectionRangeType.SELFONLY) {
			index = TaimatuControl.getTaimatuIndex(targetInfo.unit, item);
			if (index === null) {
				return EnterResult.NOTENTER;
			}
			this._targetPos = createPos(CurrentMap.getX(index), CurrentMap.getY(index));
		}
		
		if (itemUseParent.isItemSkipMode()) {
			this.mainAction();
			return EnterResult.NOTENTER;
		}
		
		this.changeCycleMode(ItemTaimatuUseMode.DEST);
		
		return EnterResult.OK;
	},
	
	moveMainUseCycle: function () {
		var mode = this.getCycleMode();
		var result = MoveResult.CONTINUE;
		
		if (mode === ItemTaimatuUseMode.DEST) {
			result = this._moveDest();
		}
		else if (mode === ItemTaimatuUseMode.DESTANIME) {
			result = this._moveDestAnime();
		}
		else if (mode === ItemTaimatuUseMode.END) {
			result = this._moveEnd();
		}
		
		return result;
	},
	
	drawMainUseCycle: function () {
		var mode = this.getCycleMode();
		
		if (mode === ItemTaimatuUseMode.DESTANIME) {
			this._dynamicAnime.drawDynamicAnime();
		}
	},
	
	mainAction: function () {
		var targetInfo = this._itemUseParent.getItemTargetInfo();
		var unit = targetInfo.unit;
		var item = targetInfo.item;
		var taimatuItemInfo = ItemPackageControl.getItemInfoObject(item);
		var sightEnd = taimatuItemInfo.getSightEnd(item);
		
		unit.custom.tmpsight = sightEnd;
		
		// 明かりを点灯したので表示更新
		CurrentMap.updateUnseenArea();
	},
	
	_moveDest: function () {
		this._showAnime(this._targetPos.x, this._targetPos.y);
		this.changeCycleMode(ItemTaimatuUseMode.DESTANIME);
		
		return MoveResult.CONTINUE;
	},
	
	_moveDestAnime: function () {
		if (this._dynamicAnime.moveDynamicAnime() !== MoveResult.CONTINUE) {
			this.changeCycleMode(ItemTaimatuUseMode.END);
		}
		
		return MoveResult.CONTINUE;
	},
	
	_moveEnd: function () {
		this.mainAction();
		return MoveResult.END;
	},
	
	_showAnime: function (xTarget, yTarget) {
		var x = LayoutControl.getPixelX(xTarget);
		var y = LayoutControl.getPixelY(yTarget);
		var anime = this._itemUseParent.getItemTargetInfo().item.getItemAnime();
		var pos = LayoutControl.getMapAnimationPos(x, y, anime);
		
		this._dynamicAnime = createObject(DynamicAnime);
		this._dynamicAnime.startDynamicAnime(anime, pos.x, pos.y);
	}
}
);




//--------------------------------
// TaimatuItemInfoクラス
//--------------------------------
var TaimatuItemInfo = defineObject(BaseItemInfo,
{
	drawItemInfoCycle: function (x, y) {
		ItemInfoRenderer.drawKeyword(x, y, this.getItemTypeName(StringTable.ItemInfoTaimatu));
		
		y += ItemInfoRenderer.getSpaceY();
		
		this.drawRange(x, y, this._item.getRangeValue(), this._item.getRangeType());
	},
	
	getSightStart: function (item) {
		var sightStart = 0;
		
		if (typeof item.custom.sightStart === 'number') {
			sightStart = item.custom.sightStart;
		}
		
		return	sightStart;
	},
	
	getSightEnd: function (item) {
		var sightEnd = 5;
		
		if (typeof item.custom.sightEnd === 'number') {
			sightEnd = item.custom.sightEnd;
		}
		
		return sightEnd;
	},
	
	getInfoPartsCount: function () {
		return 2;
	},
	
	_drawValue: function (x, y) {
	}
}
);




//--------------------------------
// TaimatuItemAvailabilityクラス
//--------------------------------
var TaimatuItemAvailability = defineObject(BaseItemAvailability,
{
	isPosEnabled: function (unit, item, x, y) {
		return true;
	},
	
	isItemAllowed: function (unit, targetUnit, item) {
		if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
			return true;
		}
		return false;
	},
	
	_checkSelfOnly: function (unit, item) {
		return true;
	},
	
	_checkMulti: function (unit, item) {
		return false;
	},
	
	_checkAll: function (unit, item) {
		return false;
	}
}
);




//--------------------------------
// TaimatuItemAIクラス
//--------------------------------
var TaimatuItemAI = defineObject(BaseItemAI,
{
	getItemScore: function (unit, combination) {
		var score = AIValue.MIN_SCORE;
		var percent, tmpsight, sightEnd;
		
		// 索敵マップ以外では何もしない
		if (CurrentMap.getSearchState() === SearchStateType.NOTSEARCH) {
			return score;
		}
		
		tmpsight = unit.custom.tmpsight;
		
		if( typeof tmpsight !== 'number' ) {
			tmpsight = 0;
		}
		
		sightEnd = combination.item.custom.sightEnd;
		if( typeof sightEnd !== 'number' ) {
			sightEnd = 0;
		}
		
		if( sightEnd === 0 ) {
			return score;
		}
		
		percent = tmpsight * 100 / sightEnd;
		
		// 現在の松明による視界追加量が松明アイテムで広がる視界の量半分以下ならスコアセット
		if (percent < 50) {
			score = 10;
		}
		
		return score;
	},
	
	getActionTargetType: function (unit, item) {
		return ActionTargetType.SINGLE;
	}
}
);




//--------------------------------
// TaimatuControlクラス
//--------------------------------
var TaimatuControl = {
	// 松明を使用する座標のインデックス値を取得（松明アニメを出す為に使用）
	getTaimatuIndex: function (targetUnit, item) {
		var rangeType = item.getRangeType();
		var index = 0;
		
		if (rangeType === SelectionRangeType.SELFONLY) {
			index = CurrentMap.getIndex(targetUnit.getMapX(), targetUnit.getMapY());
		}
		
		if (rangeType === SelectionRangeType.MULTI) {
			index = null;
		}
		
		if (rangeType === SelectionRangeType.ALL) {
			index = null;
		}
		
		return index;
	}
};


})();