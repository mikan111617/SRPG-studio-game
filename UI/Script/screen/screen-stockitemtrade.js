
var StockItemTradeMode = {
	OPERATION: 0,
	STORE: 1,
	EXTRACT: 2,
	STOREWARNING: 3,
	EXTRACTWARNING: 4
};

var StockItemTradeResult = {
	TRADEEND: 0,
	TRADENO: 1
};

var StockItemTradeScreen = defineObject(BaseScreen,
{
	_unit: null,
	_unitList: null,
	_resultCode: 0,
	_isAction: false,
	_unitItemWindow: null,
	_stockItemWindow: null,
	_itemOperationWindow: null,
	_itemInfoWindow: null,
	_infoWindow: null,
	_stockCountWindow: null,
	_unitSimpleWindow: null,
	
	setScreenData: function(screenParam) {
		this._prepareScreenMemberData(screenParam);
		this._completeScreenMemberData(screenParam);
	},
	
	moveScreenCycle: function() {
		var mode = this.getCycleMode();
		var result = MoveResult.CONTINUE;
		
		if (mode === StockItemTradeMode.OPERATION) {
			result = this._moveOperation();
		}
		else if (mode === StockItemTradeMode.STORE) {
			result = this._moveStore();
		}
		else if (mode === StockItemTradeMode.EXTRACT) {
			result = this._moveExtract();
		}
		else if (mode === StockItemTradeMode.STOREWARNING) {
			result = this._moveStoreWarning();
		}
		else if (mode === StockItemTradeMode.EXTRACTWARNING) {
			result = this._moveExtractWarning();
		}
		
		return result;
	},
	
	drawScreenCycle: function() {
		this._drawMainWindow();
		this._drawSubWindow();
	},
	
	drawScreenBottomText: function(textui) {
		var item;
		var text = '';
		
		if (this.getCycleMode() === StockItemTradeMode.OPERATION) {
			text = StringTable.Marshal_StockOperation;
		}
		else {
			item = this._itemInfoWindow.getInfoItem();
			if (item !== null) {
				text = item.getDescription();
			}
		}
		
		TextRenderer.drawScreenBottomText(text, textui);
	},
	
	getScreenInteropData: function() {
		return root.queryScreen('StockItemTrade');
	},
	
	getScreenResult: function() {
		return this._resultCode;
	},
	
	isStoreAllowed: function() {
		// 所持アイテムがなくなったため、これ以上預けれない
		if (UnitItemControl.getPossessionItemCount(this._unit) === 0) {
			return false;
		}
		
		// ストックに空きがないため、これ以上預けれない
		if (!StockItemControl.isStockItemSpace()) {
			return false;
		}
		
		return true;
	},
	
	isExtractAllowed: function() {
		// ストックアイテムがなくなったため、これ以上引き出せない
		if (StockItemControl.getStockItemCount() === 0) {
			return false;
		}
		
		// ユニットアイテムに空きがないため、これ以上引き出せない
		if (!UnitItemControl.isUnitItemSpace(this._unit)) {
			return false;
		}
		
		return true;
	},
	
	_prepareScreenMemberData: function(screenParam) {
		this._unit = screenParam.unit;
		this._unitList = screenParam.unitList;
		this._resultCode = StockItemTradeResult.TRADENO;
		this._isAction = false;
		this._unitItemWindow = createWindowObject(ItemListWindow, this);
		this._stockItemWindow = createWindowObject(ItemListWindow, this);
		this._itemOperationWindow = createWindowObject(ItemOperationWindow, this);
		this._itemInfoWindow = createWindowObject(ItemInfoWindow, this);
		this._infoWindow = createWindowObject(InfoWindow, this);
		this._stockCountWindow = createWindowObject(StockCountWindow, this);
		this._unitSimpleWindow = this._createSimpleWindow();
	},
	
	_completeScreenMemberData: function(screenParam) {
		var count = LayoutControl.getObjectVisibleCount(ItemRenderer.getItemHeight(), 15) - 2;
		
		if (count > DataConfig.getMaxUnitItemCount()) {
			count = DataConfig.getMaxUnitItemCount();
		}
		
		this._unitItemWindow.setItemFormation(count);
		this._unitItemWindow.setUnitItemFormation(this._unit);
		this._unitItemWindow.enableWarningState(true);
		
		count = LayoutControl.getObjectVisibleCount(ItemRenderer.getItemHeight(), 15);
		this._stockItemWindow.setItemFormation(count);
		this._stockItemWindow.setStockItemFormation();
		
		if (this._unitSimpleWindow !== null) {
			this._unitSimpleWindow.setFaceUnitData(this._unit);
		}
		
		this._processMode(StockItemTradeMode.OPERATION);
	},
	
	_moveOperation: function() {
		var index;
		var input = this._itemOperationWindow.moveWindow();
		var result = MoveResult.CONTINUE;
		
		if (input === ScrollbarInput.SELECT) {
			index = this._itemOperationWindow.getOperationIndex();
			if (index === 0 && this.isExtractAllowed()) {
				this._processMode(StockItemTradeMode.EXTRACT);
			}
			else if (index === 1 && this.isStoreAllowed()) {
				this._processMode(StockItemTradeMode.STORE);
			}
			else if (index === 2 && this.isStoreAllowed()) {
				this._storeAllItem();
			}
		}
		else if (input === ScrollbarInput.CANCEL) {
			if (this._isAction) {
				// 何らかの交換を行った場合は、交換済みを示す値を返す
				this._resultCode = StockItemTradeResult.TRADEEND;
			}
			else {
				this._resultCode = StockItemTradeResult.TRADENO;
			}
			
			// アイテムの更新が終わった後の処理を行う
			ItemControl.updatePossessionItem(this._unit);
			
			result = MoveResult.END;
		}
		else if (this.getCycleMode() === StockItemTradeMode.OPERATION) {
			if (InputControl.isInputAction(InputType.UP) || MouseControl.isInputAction(MouseType.UPWHEEL)) {
				this._changePage(false);
			}
			else if (InputControl.isInputAction(InputType.DOWN) || MouseControl.isInputAction(MouseType.DOWNWHEEL)) {
				this._changePage(true);
			}
		}
		
		return result;
	},
	
	_moveStore: function() {
		var item;
		var input = this._unitItemWindow.moveWindow();
		
		if (input === ScrollbarInput.SELECT) {
			if (Miscellaneous.isTradeDisabled(this._unit, this._unitItemWindow.getCurrentItem())) {
				this._playOperationBlockSound();
				return MoveResult.CONTINUE;
			}
		
			// アイテムを預ける
			this._storeItem();
			
			if (!this.isStoreAllowed()) {
				this._processMode(StockItemTradeMode.OPERATION);
				this._itemInfoWindow.setInfoItem(null);
			}
			
			// 一度でも交換を行った場合はtrueになる
			this._isAction = true;
		}
		else if (input === ScrollbarInput.CANCEL) {
			this._itemInfoWindow.setInfoItem(null);
			this._processMode(StockItemTradeMode.OPERATION);
		}
		else if (input === ScrollbarInput.NONE) {
			item = this._unitItemWindow.getCurrentItem();
			this._itemInfoWindow.setInfoItem(item);
		}
		
		return MoveResult.CONTINUE;
	},
	
	_moveExtract: function() {
		var item;
		var input = this._stockItemWindow.moveWindow();
		
		if (input === ScrollbarInput.SELECT) {	
			// アイテムを取り出す
			this._extractItem();
			
			if (!this.isExtractAllowed()) {
				this._processMode(StockItemTradeMode.OPERATION);
				this._itemInfoWindow.setInfoItem(null);
			}
			
			// 一度でも交換を行った場合はtrueになる
			this._isAction = true;
		}
		else if (input === ScrollbarInput.CANCEL) {
			this._itemInfoWindow.setInfoItem(null);
			this._processMode(StockItemTradeMode.OPERATION);
		}
		else if (input === ScrollbarInput.NONE) {
			item = this._stockItemWindow.getCurrentItem();
			this._itemInfoWindow.setInfoItem(item);
		}
		
		return MoveResult.CONTINUE;
	},
	
	_moveStoreWarning: function() {
		if (this._infoWindow.moveWindow() !== MoveResult.CONTINUE) {
			this._processMode(StockItemTradeMode.OPERATION);
		}
		
		return MoveResult.CONTINUE;
	},
	
	_moveExtractWarning: function() {
		if (this._infoWindow.moveWindow() !== MoveResult.CONTINUE) {
			this._processMode(StockItemTradeMode.OPERATION);
		}
		
		return MoveResult.CONTINUE;
	},
	
	_drawMainWindow: function() {
		var xInfo, yInfo;
		var unitWindowWidth = this._unitItemWindow.getWindowWidth();
		var stockWindowHeight = this._stockItemWindow.getWindowHeight();
		var width = this._unitItemWindow.getWindowWidth() + this._stockItemWindow.getWindowWidth();
		var x = LayoutControl.getCenterX(-1, width);
		var y = LayoutControl.getCenterY(-1, stockWindowHeight);
		
		this._itemOperationWindow.drawWindow(x, y);
		this._unitItemWindow.drawWindow(x, y + this._itemOperationWindow.getWindowHeight());
		
		if (this._isRightSideInfoWindow()) {
			this._stockItemWindow.drawWindow(x + unitWindowWidth, y);
			
			xInfo = x + this._stockItemWindow.getWindowWidth();
			yInfo = (y + stockWindowHeight) - this._itemInfoWindow.getWindowHeight();
			this._itemInfoWindow.drawWindow(xInfo, yInfo);
		}
		else {
			xInfo = (x + unitWindowWidth) - this._itemInfoWindow.getWindowWidth();
			yInfo = (y + stockWindowHeight) - this._itemInfoWindow.getWindowHeight();
			this._itemInfoWindow.drawWindow(xInfo, yInfo);
			
			// カーソルが被らないように、_unitItemWindowや_itemInfoWindowより後に描画
			this._stockItemWindow.drawWindow(x + unitWindowWidth, y);
		}
		
		xInfo = (x + unitWindowWidth + this._stockItemWindow.getWindowWidth()) - this._stockCountWindow.getWindowWidth();
		yInfo = (y - this._stockCountWindow.getWindowHeight());
		this._stockCountWindow.drawWindow(xInfo, yInfo);
		
		if (this._unitSimpleWindow !== null && this._unitList !== null && this.getCycleMode() === StockItemTradeMode.OPERATION) {
			xInfo = (x + unitWindowWidth) - this._unitSimpleWindow.getWindowWidth();
			yInfo = (y + stockWindowHeight) - this._unitSimpleWindow.getWindowHeight();
			this._unitSimpleWindow.drawWindow(xInfo, yInfo);
		}
	},
	
	_drawSubWindow: function() {
		var x, y;
		var mode = this.getCycleMode();
		
		if (mode === StockItemTradeMode.STOREWARNING) {
			x = LayoutControl.getCenterX(-1, this._infoWindow.getWindowWidth());
			y = LayoutControl.getCenterY(-1, this._infoWindow.getWindowHeight());
			this._infoWindow.drawWindow(x, y);
		}
	},
	
	_storeItem: function() {
		var index = this._unitItemWindow.getItemIndex();
		var item = UnitItemControl.getItem(this._unit, index);
		
		if (item === null) {
			return;
		}
		
		this._cutUnitItem(index);
		this._pushStockItem(item);
		
		this._updateListWindow();
	},
	
	_extractItem: function() {
		var index = this._stockItemWindow.getItemIndex();
		var item = StockItemControl.getStockItem(index);
		
		if (item === null) {
			return;
		}
		
		this._cutStockItem(index);
		this._pushUnitItem(item);
		
		this._updateListWindow();
	},
	
	_storeAllItem: function() {
		var i, count, item;
				
		for (;;) {
			if (!this.isStoreAllowed()) {
				break;
			}
			
			count = UnitItemControl.getPossessionItemCount(this._unit);
			for (i = 0; i < count; i++) {
				if (!Miscellaneous.isTradeDisabled(this._unit, UnitItemControl.getItem(this._unit, i))) {
					break;
				}
			}
			
			if (i === count) {
				break;
			}
			
			item = this._cutUnitItem(i);
			if (item === null) {
				break;
			}
			this._pushStockItem(item);
		}
		
		this._updateListWindow();
		
		this._isAction = true;
	},
	
	_isRightSideInfoWindow: function() {
		return this.getCycleMode() === StockItemTradeMode.STORE;
	},
	
	_cutUnitItem: function(index) {
		return UnitItemControl.cutItem(this._unit, index);
	},
	
	_cutStockItem: function(index) {
		StockItemControl.cutStockItem(index);
	},
	
	_pushUnitItem: function(item) {
		UnitItemControl.pushItem(this._unit, item);
	},
	
	_pushStockItem: function(item) {
		StockItemControl.pushStockItem(item);
	},
	
	_updateListWindow: function() {
		// ユニットアイテムやストックアイテムを変更した場合は、
		// ウインドウの中身も更新するべきであるため、そのための処理を行う。
		this._updateItemWindow(true);
		
		this._updateItemWindow(false);
	},
	
	_updateItemWindow: function(isStock) {
		var itemWindow, scrollbar, index, yScroll, scrollableData;
		
		if (isStock) {
			itemWindow = this._stockItemWindow;
		}
		else {
			itemWindow = this._unitItemWindow;
		}
		scrollbar = itemWindow.getItemScrollbar();
		
		index = itemWindow.getItemIndex();
		scrollableData = scrollbar.getScrollableData();
		yScroll = scrollbar.getScrollYValue();
		// 下スクロールできる状態でない場合
		if (!scrollableData.isBottom) {
			// 上スクロールすることで、空白が生じしないようにする
			if (yScroll > 0) {
				yScroll--;
			}
		}
		
		if (isStock) {
			itemWindow.setStockItemFormation();
		}
		else {
			itemWindow.setUnitItemFormation(this._unit);
		}
		
		// indexが現在のスクロール範囲内に収まるようにする
		index = this._checkItemIndex(index, yScroll, scrollbar);
		
		itemWindow.setItemIndex(index);
		scrollbar.setScrollYValue(yScroll);
	},
	
	_checkItemIndex: function(index, yScroll, scrollbar) {
		var count, max;
		
		if (scrollbar.getObjectCount() < scrollbar.getShowRowCount()) {
			count = scrollbar.getObjectCount();
		}
		else {
			count = scrollbar.getShowRowCount();
		}
		
		max = yScroll + count - 1;
		if (yScroll > index) {
			index = yScroll;
		}
		else if (index > max) {
			index = max;
		}
		
		return index;
	},
	
	_changePage: function(isNext) {
		var i, count;
		var index = -1;
		
		if (this._unitSimpleWindow === null || this._unitList === null) {
			return;
		}
		
		count = this._unitList.getCount();
		for (i = 0; i < count; i++) {
			if (this._unitList.getData(i) === this._unit) {
				index = i;
				break;
			}
		}
		
		if (count === 1 || index === -1) {
			return;
		}
		
		if (isNext) {
			if (++index > count - 1) {
				index = 0;
			}
		}
		else {
			if (--index < 0) {
				index = count - 1;
			}
		}
		
		this._unit = this._unitList.getData(index);
		this._unitItemWindow.setUnitItemFormation(this._unit);
		this._unitSimpleWindow.setFaceUnitData(this._unit);
		
		this._playMenuPageChangeSound();
	},
	
	_playMenuPageChangeSound: function() {
		MediaControl.soundDirect('menutargetchange');
	},
	
	_playOperationBlockSound: function() {
		MediaControl.soundDirect('operationblock');
	},
	
	_processMode: function(mode) {
		if (mode === StockItemTradeMode.OPERATION) {
			this._itemOperationWindow.setItemOperationData();
			this._itemOperationWindow.enableSelectCursor(true);
			
			this._unitItemWindow.setActive(false);
			this._unitItemWindow.setForceSelect(-1);
			this._stockItemWindow.setActive(false);
			this._stockItemWindow.setForceSelect(-1);
		}
		else if (mode === StockItemTradeMode.STORE) {
			this._unitItemWindow.enableSelectCursor(true);
			this._itemOperationWindow.enableSelectCursor(false);
			this._itemInfoWindow.setInfoItem(this._unitItemWindow.getCurrentItem());
		}
		else if (mode === StockItemTradeMode.EXTRACT) {
			this._stockItemWindow.enableSelectCursor(true);
			this._itemOperationWindow.enableSelectCursor(false);
			this._itemInfoWindow.setInfoItem(this._stockItemWindow.getCurrentItem());
		}
		else if (mode === StockItemTradeMode.STOREWARNING) {
			this._infoWindow.setInfoMessage(StringTable.ItemChange_StockItemFull);
		}
		else if (mode === StockItemTradeMode.EXTRACTWARNING) {
			this._infoWindow.setInfoMessage(StringTable.ItemChange_StockItemFull);
		}
		
		this.changeCycleMode(mode);
	},
	
	_createSimpleWindow: function() {
		var obj;
		
		if (DataConfig.isHighResolution()) {
			obj = createWindowObject(UnitSimpleWindow, this);
		}
		else {
			obj = createWindowObject(UnitSimpleNameWindow, this);
		}
		
		return obj;
	}
}
);

var StockCountWindow = defineObject(BaseWindow,
{
	moveWindowContent: function() {
		return MoveResult.END;
	},
	
	drawWindowContent: function(x, y) {
		var textui = this.getWindowTextUI();
		var color = textui.getColor();
		var font = textui.getFont();
		
		NumberRenderer.drawNumber(x + 42, y, StockItemControl.getStockItemCount());
		
		TextRenderer.drawKeywordText(x + 60, y, '/', -1, color, font);
		
		NumberRenderer.drawNumber(x + 95, y, DataConfig.getMaxStockItemCount());
	},
	
	getWindowWidth: function() {
		return 140;
	},
	
	getWindowHeight: function() {
		return 50;
	}
}
);

var ItemOperationWindow = defineObject(BaseWindow,
{
	_scrollbar: null,
	
	setItemOperationData: function() {
		var arr = [StringTable.StockItem_Extract, StringTable.StockItem_Store, StringTable.StockItem_AllStore];
		
		this._scrollbar = createScrollbarObject(ItemOperationScrollbar, this);
		this._scrollbar.setScrollFormation(3, 1);
		this._scrollbar.setObjectArray(arr);
	},
	
	moveWindowContent: function() {
		return this._scrollbar.moveInput();
	},
	
	drawWindowContent: function(x, y) {
		this._scrollbar.drawScrollbar(x, y);
	},
	
	getWindowWidth: function() {
		return ItemRenderer.getItemWindowWidth();
	},
	
	getWindowHeight: function() {
		return this._scrollbar.getScrollbarHeight() + (this.getWindowYPadding() * 2);
	},
	
	getOperationIndex: function() {
		return this._scrollbar.getIndex();
	},
	
	enableSelectCursor: function(isActive) {
		this._scrollbar.enableSelectCursor(isActive);
	}
}
);

var ItemOperationScrollbar = defineObject(BaseScrollbar,
{	
	drawScrollContent: function(x, y, object, isSelect, index) {
		var color;
		var textui = this.getParentTextUI();
		var font = textui.getFont();
		var length = this._getTextLength();
		
		if (this._isEnabled(index)) {
			color = textui.getColor();
		}
		else {
			color = ColorValue.DISABLE;
		}
	
		TextRenderer.drawKeywordText(x, y, object, length, color, font);
	},
	
	playSelectSound: function() {
		var index = this.getIndex();
		var isSelect = this._isEnabled(index);
		
		if (isSelect) {
			MediaControl.soundDirect('commandselect');
		}
		else {
			MediaControl.soundDirect('operationblock');
		}
	},
	
	getObjectWidth: function() {
		return Math.floor(ItemRenderer.getItemWidth() / 3);
	},
	
	getObjectHeight: function() {
		return DefineControl.getTextPartsHeight() - 3;
	},
	
	_getTextLength: function() {
		return this.getObjectWidth();
	},
	
	_isEnabled: function(index) {
		if (index === 0) {
			return this.getParentInstance().getParentInstance().isExtractAllowed();
		}
		else if (index === 1) {
			return this.getParentInstance().getParentInstance().isStoreAllowed();
		}
		else if (index === 2) {
			return this.getParentInstance().getParentInstance().isStoreAllowed();
		}
		else {
			return true;
		}
	}
}
);
