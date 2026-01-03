
/*--------------------------------------------------------------------------
  
  全てのストックアイテムをグローバルパラメータに格納し、
  任意のタイミングで復元できるようにします。
  別の部隊のストーリーを進行させる場合において、前の部隊のストックアイテムをそのまま引き継ぐのではなく、
  一旦退避させる目的で使用します。
  
  使用方法:
  イベントコマンドの「スクリプトの実行」で「コードの実行」にチェックし、
  テキスト領域に
  
  ItemRecycler.serialize();
  
  のように記述します。
  これにより、グローバルパラメータのrecycleArrayに全ストックアイテムの情報が保存され、
  ストックアイテムは空になります。
  
  退避させておいたストックアイテムを取り出す場合は、場所イベントでカスタムを選択し、
  キーワードにOfficial_Recycleを設定します。
  これにより、預かり所というコマンドが表示されるため、
  そこからストックアイテムを取り出すことができます。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2017/06/10 公開
  
--------------------------------------------------------------------------*/

var ItemRecycler = {
	serialize: function() {
		var i, item, obj;
		var count = StockItemControl.getStockItemCount();
		var arr = [];
		
		for (i = 0; i < count; i++) {
			item = StockItemControl.getStockItem(i);
			
			// 1つのストックアイテムの情報を配列に保存する。
			// getLimitを呼び出して現在の耐久を含めるようにする。
			obj = {};
			obj.id = item.getId();
			obj.isWeapon = item.isWeapon();
			obj.limit = item.getLimit();
			arr.push(obj);
		}
		
		root.getMetaSession().global.recycleArray = arr;
		
		StockItemControl.getStockItemArray().length = 0;
	},
	
	// 預かり所を経由せず、以下の方法でも復元できるが、ストックアイテムが一杯に達する可能性がある
	deserialize: function() {
		var obj, item, newItem;
		var globalCustom = root.getMetaSession().global;
		var weaponList = root.getBaseData().getWeaponList();
		var itemList = root.getBaseData().getItemList();
		var itemArray = StockItemControl.getStockItemArray();
		
		while (1) {
			obj = globalCustom.recycleArray[0];
			if (obj.isWeapon) {
				item = weaponList.getDataFromId(obj.id);
			}
			else {
				item = itemList.getDataFromId(obj.id);
			}
			
			if (item !== null) {
				newItem = root.duplicateItem(item);
				newItem.setLimit(obj.limit);
				itemArray.push(newItem);
			}
			
			// アイテムを1つ取り出したため、要素をカットする
			globalCustom.recycleArray.shift();
			
			// 預かりアイテムがなくなったか、ストックが一杯になった
			if (globalCustom.recycleArray.length === 0 || itemArray.length === DataConfig.getMaxStockItemCount()) {
				break;
			}
		}
	}
};

(function() {

var RecycleStrting = {
	Title: '預かり所',
	Question: 'このアイテムをストックに送りますか？',
	Info: 'ストックアイテムが一杯です。',
	Keyword: 'Official_Recycle'
};

var RecycleScreenMode = {
	SELECT: 0,
	CONFIRM: 1,
	WARNING: 2
};

var RecycleScreen = defineObject(BaseScreen,
{
	_resultCode: 0,
	_itemWindow: null,
	_questionWindow: null,
	_infoWindow: null,
	
	setScreenData: function(screenParam) {
		var globalCustom = root.getMetaSession().global;
		
		if (typeof globalCustom.recycleArray === 'undefined') {
			globalCustom.recycleArray = [];
		}
		
		this._prepareScreenMemberData(screenParam);
		this._completeScreenMemberData(screenParam);
	},
	
	moveScreenCycle: function() {
		var mode = this.getCycleMode();
		var result = MoveResult.CONTINUE;
		
		if (mode === RecycleScreenMode.SELECT) {
			result = this._moveSelect();
		}
		else if (mode === RecycleScreenMode.CONFIRM) {
			result = this._moveQuestion();
		}
		else if (mode === RecycleScreenMode.WARNING) {
			result = this._moveWarning();
		}
		
		return result;
	},
	
	getScreenTitleName: function() {
		return RecycleStrting.Title;
	},
	
	_moveSelect: function() {
		var item;
		var input = this._itemWindow.moveWindow();
		
		if (input === ScrollbarInput.SELECT) {
			if (StockItemControl.isStockItemSpace()) {
				this._questionWindow.setQuestionActive(true);
				this.changeCycleMode(RecycleScreenMode.CONFIRM);
			}
			else {
				this.changeCycleMode(RecycleScreenMode.WARNING);
			}
		}
		else if (input === ScrollbarInput.CANCEL) {
			return MoveResult.END;
		}
		else if (input === ScrollbarInput.NONE) {
			if (this._itemWindow.isIndexChanged()) {
				item = this._itemWindow.getCurrentItem();
				this._itemInfoWindow.setInfoItem(item);
			}
		}
		
		return MoveResult.CONTINUE;
	},
	
	_moveQuestion: function() {
		var index;
		
		if (this._questionWindow.moveWindow() !== MoveResult.CONTINUE) {
			if (this._questionWindow.getQuestionAnswer() === QuestionAnswer.YES) {
				// 選択したアイテムをストックに格納
				StockItemControl.pushStockItem(this._itemWindow.getCurrentItem());
				
				// アイテムを取り出したことを記録
				this._resultCode = 1;
				
				// アイテムを1つ取り出したため、要素をカットする
				index = this._itemWindow.getItemIndex();
				root.getMetaSession().global.recycleArray.splice(index, 1);
				
				if (root.getMetaSession().global.recycleArray.length === 0) {
					return MoveResult.END;
				}
				
				// recycleArrayの要素が1つ減ったため、スクロールバーを再構築する
				this._setRecycleItem();
			}
			
			this._itemWindow.enableSelectCursor(true);
			this.changeCycleMode(RecycleScreenMode.SELECT);
		}
		
		return MoveResult.CONTINUE;
	},
	
	_moveWarning: function() {
		if (this._infoWindow.moveWindow() !== MoveResult.CONTINUE) {
			this.changeCycleMode(RecycleScreenMode.SELECT);
		}
		
		return MoveResult.CONTINUE;
	},
	
	drawScreenCycle: function() {
		var mode = this.getCycleMode();
		var x = LayoutControl.getCenterX(-1, this._itemWindow.getWindowWidth());
		var y = LayoutControl.getCenterY(-1, this._itemWindow.getWindowHeight());
		
		this._itemWindow.drawWindow(x, y);
		
		if (this._itemWindow.getItemScrollbar().getObjectCount() === 0) {
			this._drawNoDataText(x, y, this._itemWindow.getWindowWidth(), this._itemWindow.getWindowHeight());
		}
		
		if (mode === RecycleScreenMode.CONFIRM) {
			x = LayoutControl.getCenterX(-1, this._questionWindow.getWindowWidth());
			y = LayoutControl.getCenterY(-1, this._questionWindow.getWindowHeight());
			this._questionWindow.drawWindow(x, y);
		}
		else if (mode === RecycleScreenMode.WARNING) {
			x = LayoutControl.getCenterX(-1, this._infoWindow.getWindowWidth());
			y = LayoutControl.getCenterY(-1, this._infoWindow.getWindowHeight());
			this._infoWindow.drawWindow(x, y);
		}
	},
	
	drawScreenBottomText: function(textui) {
		var item = this._itemInfoWindow.getInfoItem();
		var text = '';
		
		if (item !== null) {
			text = item.getDescription();
		}
		
		TextRenderer.drawScreenBottomText(text, textui);
	},
	
	getScreenInteropData: function() {
		return root.queryScreen('StockItemTrade');
	},
	
	getScreenResult: function() {
		return this._resultCode;
	},
	
	_prepareScreenMemberData: function(screenParam) {
		this._itemWindow = createWindowObject(ItemListWindow, this);
		this._itemInfoWindow = createWindowObject(ItemInfoWindow, this);
		this._questionWindow = createWindowObject(QuestionWindow, this);
		this._infoWindow = createWindowObject(InfoWindow, this);
	},
	
	_completeScreenMemberData: function(screenParam) {
		this._itemWindow.getItemScrollbar().setScrollFormation(3, 9);
		
		this._itemWindow.enableSelectCursor(true);
		this._setRecycleItem();
		
		this._questionWindow.setQuestionMessage(RecycleStrting.Question);
		
		this._infoWindow.setInfoMessage(RecycleStrting.Info);
		
		this.changeCycleMode(RecycleScreenMode.SELECT);
	},
	
	_setRecycleItem: function() {
		var i;
		var scrollbar = this._itemWindow.getItemScrollbar();
		var arr = this._convertArray();
		var count = arr.length;
		
		scrollbar.resetScrollData();
		
		for (i = 0; i < count; i++) {
			scrollbar.objectSet(arr[i]);
		}
		
		scrollbar.objectSetEnd();
	},
	
	_convertArray: function() {
		var i, obj, item, newItem;
		var weaponList = root.getBaseData().getWeaponList();
		var itemList = root.getBaseData().getItemList();
		var recycleArray = root.getMetaSession().global.recycleArray;
		var count = recycleArray.length;
		var arr = [];
		
		// recycleArrayを参考にアイテムの配列を組み立てる
		for (i = 0; i < count; i++) {
			obj = recycleArray[i];
			if (obj.isWeapon) {
				item = weaponList.getDataFromId(obj.id);
			}
			else {
				item = itemList.getDataFromId(obj.id);
			}
			
			if (item !== null) {
				newItem = root.duplicateItem(item);
				newItem.setLimit(obj.limit);
				arr.push(newItem);
			}
		}
		
		return arr;
	},
	
	_drawNoDataText: function(x, y, width, height) {
		var range;
		var text = StringTable.Communication_NoData;
		var textui = this._itemWindow.getWindowTextUI();
		var color = textui.getColor();
		var font = textui.getFont();
		
		range = createRangeObject(x, y, width, height);
		TextRenderer.drawRangeText(range, TextFormat.CENTER, text, -1, color, font);
	}
}
);

var RecycleCommandMode = {
	EVENT: 0,
	SCREEN: 1
};

UnitCommand.Recycle = defineObject(UnitListCommand,
{
	_capsuleEvent: null,
	_recycleScreen: null,
	
	openCommand: function() {
		this._prepareCommandMemberData();
		this._completeCommandMemberData();
	},
	
	moveCommand: function() {
		var mode = this.getCycleMode();
		var result = MoveResult.CONTINUE;
		
		if (mode === RecycleCommandMode.EVENT) {
			result = this._moveTop();
		}
		else if (mode === RecycleCommandMode.SCREEN) {
			result = this._moveScreen();
		}
		
		return result;
	},
	
	isCommandDisplayable: function() {
		var event = this._getEvent();
		
		return event !== null && event.isEvent() && this._isRecycleAllowed(event);
	},
	
	getCommandName: function() {
		return RecycleStrting.Title;
	},
	
	isRepeatMoveAllowed: function() {
		return DataConfig.isUnitCommandMovable(RepeatMoveType.CUSTOM);
	},
	
	_prepareCommandMemberData: function() {
		this._capsuleEvent = createObject(CapsuleEvent);
	},
	
	_completeCommandMemberData: function() {
		var event = this._getEvent();
		
		// 実行済みにならないようにfalseを指定
		this._capsuleEvent.enterCapsuleEvent(event, false);
		this.changeCycleMode(RecycleCommandMode.EVENT);
	},
	
	_moveTop: function() {
		var screenParam;
		
		if (this._capsuleEvent.moveCapsuleEvent() !== MoveResult.CONTINUE) {
			screenParam = this._createScreenParam();
			this._recycleScreen = createObject(RecycleScreen);
			SceneManager.addScreen(this._recycleScreen, screenParam);
			
			this.changeCycleMode(RecycleCommandMode.SCREEN);
		}
		
		return MoveResult.CONTINUE;
	},
	
	_moveScreen: function() {
		if (SceneManager.isScreenClosed(this._recycleScreen)) {
			if (this._recycleScreen.getScreenResult() === 1) {
				this.endCommandAction();
			}
			
			return MoveResult.END;
		}
		
		return MoveResult.CONTINUE;
	},
	
	_getEvent: function() {
		// カスタムの場所イベントを示すPlaceEventType.CUSTOMを指定
		return PosChecker.getPlaceEventFromUnit(PlaceEventType.CUSTOM, this.getCommandTarget());
	},
	
	_createScreenParam: function() {
		var screenParam = {};
		
		screenParam.unit = this.getCommandTarget();
		
		return screenParam;
	},
	
	_isRecycleAllowed: function(event) {
		return event.getPlaceEventInfo().getCustomKeyword() === RecycleStrting.Keyword;
	}
}
);

var alias1 = UnitCommand.configureCommands;
UnitCommand.configureCommands = function(groupArray) {
	alias1.call(this, groupArray);
	
	groupArray.insertObject(UnitCommand.Recycle, groupArray.length - 2);
};

})();
