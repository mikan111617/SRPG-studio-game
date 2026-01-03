
var RecollectionMode = {
	TOP: 0,
	EVENT: 1,
	BACKSTART: 2,
	BACKEND: 3
};

var RecollectionScreen = defineObject(BaseScreen,
{
	_event: null,
	_isAutoBackground: false,
	_scrollbar: null,
	_descriptionChanger: null,
	_isThumbnailMode: false,
	_eventArray: null,
	
	setScreenData: function(screenParam) {
		this._prepareScreenMemberData(screenParam);
		this._completeScreenMemberData(screenParam);
	},
	
	moveScreenCycle: function() {
		var mode = this.getCycleMode();
		var result = MoveResult.CONTINUE;
		
		if (mode === RecollectionMode.TOP) {
			result = this._moveTop();
		}
		else if (mode === RecollectionMode.EVENT) {
			result = this._moveEvent();
		}
		else if (mode === RecollectionMode.BACKSTART) {
			result = this._moveBackStart();
		}
		else if (mode === RecollectionMode.BACKEND) {
			result = this._moveBackEnd();
		}
				
		return result;
	},
	
	drawScreenCycle: function() {
		this._drawTop();
	},
	
	drawScreenTopText: function(textui) {
		TextRenderer.drawScreenTopTextCenter(this.getScreenTitleName(), textui);
	},
	
	drawScreenBottomText: function(textui) {
		this._descriptionChanger.drawBottomDescription(textui, this._scrollbar);
	},
	
	getScreenInteropData: function() {
		return root.queryScreen('Recollection');
	},
	
	getExtraDisplayName: function() {
		return this.getScreenTitleName();
	},
	
	getExtraDescription: function() {
		return StringTable.Extra_Recollection;
	},
	
	_prepareScreenMemberData: function(screenParam) {
		this._eventArray = this._createEventArray();
		this._event = null;
		this._isAutoBackground = false;
		this._scrollbar = createScrollbarObject(this._isThumbnailMode ? ThumbnailScrollbar : DictionaryScrollbar, this);
		this._descriptionChanger = createObject(DescriptionChanger);
	},
	
	_completeScreenMemberData: function(screenParam) {
		this._setScrollbarData();
		this._descriptionChanger.setDescriptionData();
		this._descriptionChanger.setDescriptionText(this._scrollbar);
		
		this.changeCycleMode(RecollectionMode.TOP);
	},
	
	_createEventArray: function() {
		var i, event, handle;
		var list = root.getBaseData().getRecollectionEventList();
		var count = list.getCount();
		var eventArray = [];
		
		for (i = 0; i < count; i++) {
			event = list.getData(i);
			if (event.getRecollectionEventInfo().isExtraDisplayable()) {
				eventArray.push(event);
				
				handle = event.getRecollectionEventInfo().getThumbnailResourceHandle();
				if (!handle.isNullHandle()) {
					this._isThumbnailMode = true;
				}
			}
		}
		
		return eventArray;
	},
	
	_setScrollbarData: function() {
		var dictionaryScrollbarParam = this._createDictionaryScrollbarParam();
		
		this._scrollbar.setDictionaryScrollbarParam(dictionaryScrollbarParam);
		this._scrollbar.setDictionaryFormation();
		this._scrollbar.setActive(true);
		this._scrollbar.setObjectArray(this._eventArray);
	},
	
	_createDictionaryScrollbarParam: function() {
		var dictionaryScrollbarParam = StructureBuilder.buildDictionaryScrollbarParam();
		
		dictionaryScrollbarParam.isRecollectionMode = true;
		dictionaryScrollbarParam.funcCondition = function(object, index) {
			return object.getExecutedMark() === EventExecutedType.EXECUTED;
		};
		
		return dictionaryScrollbarParam;
	},
	
	_moveTop: function() {
		var input = this._scrollbar.moveInput();
		var result = MoveResult.CONTINUE;
		
		if (input === ScrollbarInput.SELECT) {
			result = this._moveSelect();
		}
		else if (input === ScrollbarInput.CANCEL) {
			result = this._moveCancel();
		}
		else if (input === ScrollbarInput.NONE) {
			result = this._moveNone();
		}
		
		return result;
	},
	
	_moveSelect: function() {
		var generator;
		var event = this._scrollbar.getObject();
		
		if (this._scrollbar.isNameDisplayable(event)) {
			if (event.getRecollectionEventInfo().isRandomBackground()) {
				// ランダム背景の場合は、イベントコマンドの「背景画像の変更」を明示的に行う
				generator = root.getEventGenerator();
				generator.backgroundChange(BackgroundChangeType.CHANGE, Miscellaneous.getRandomBackgroundHandle(), GraphicsType.EVENTBACK, BackgroundTransitionType.BLACK);
				generator.execute();
				
				this._isAutoBackground = true;
				this.changeCycleMode(RecollectionMode.BACKSTART);
			}
			else {
				this._isAutoBackground = false;
				event.startEvent();
				this.changeCycleMode(RecollectionMode.EVENT);
			}
		}
		
		return MoveResult.CONTINUE;
	},
	
	_moveCancel: function() {
		this._descriptionChanger.endDescription();
		return MoveResult.END;
	},
	
	_moveNone: function() {
		this._descriptionChanger.setDescriptionText(this._scrollbar);
		return MoveResult.CONTINUE;
	},
	
	_moveEvent: function() {
		var generator;
		
		if (EventCommandManager.isEventRunning(this._event)) {
			return MoveResult.CONTINUE;
		}
		
		if (this._isAutoBackground) {
			generator = root.getEventGenerator();
			generator.backgroundChange(BackgroundChangeType.NONE, root.createEmptyHandle(), GraphicsType.EVENTBACK, BackgroundTransitionType.BLACK);
			generator.execute();
			
			this.changeCycleMode(RecollectionMode.BACKEND);
		}
		else {
			this.changeCycleMode(RecollectionMode.TOP);
		}
		
		return MoveResult.CONTINUE;
	},
	
	_moveBackStart: function() {
		var event = this._scrollbar.getObject();
		
		// ランダム背景の設定が完了したから、イベントを実行する
		event.startEvent();
		this._event = event;
		
		this.changeCycleMode(RecollectionMode.EVENT);
		
		return MoveResult.CONTINUE;
	},
	
	_moveBackEnd: function() {
		// ランダム背景の消去が完了したから、TOPに戻る
		this.changeCycleMode(RecollectionMode.TOP);
		return MoveResult.CONTINUE;
	},
	
	_drawTop: function() {
		var x = LayoutControl.getCenterX(-1, this._scrollbar.getScrollbarWidth());
		var y = LayoutControl.getCenterY(-1, this._scrollbar.getScrollbarHeight());
		
		this._scrollbar.drawScrollbar(x, y);
	},
	
	_drawEvent: function() {
	}
}
);
