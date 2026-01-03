
/*--------------------------------------------------------------------------
  
  エクストラ画面に「アニメ照会」という項目を追加し、
  ゲーム中に表示されたモーション画像を閲覧できるようにします。
  リアル戦闘を無効にしている場合は、項目は表示されません。
  
  Plugin導入時点ではモーションが?で表示されるため、
  最初はゲームオプションの世界観設定のオプションで「テストプレイ時に全データを閲覧可能にする」をチェックし、
  主な表示内容を確認することが推奨されます。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2016/06/10 いくつかの修正
  2015/11/23 drawMotion呼び出しを修正
  2015/05/09 isMotionGraphicsEnabledの判定を追加
  2015/04/08 公開
  
--------------------------------------------------------------------------*/

(function() {

var alias1 = ExtraScreen._configureExtraScreens;
ExtraScreen._configureExtraScreens = function(groupArray) {
	alias1.call(this, groupArray);
	
	if (DataConfig.isMotionGraphicsEnabled()) {
		groupArray.appendObject(AnimeViewScreen);
	}
};

var AnimeViewMode = {
	TOP: 0,
	MAIN: 1
};

var AnimeViewScreen = defineObject(BaseScreen,
{
	_motionIndex: 0,
	_motionId: 0,
	_isMotionSelect: false,
	_animeData: null,
	_scrollbarTop: null,
	_scrollbarMotion: null,
	_scrollbarFrame: null,
	_animeSimple: null,
	
	setScreenData: function(param) {
		this._prepareScreenMemberData(param);
		this._completeScreenMemberData(param);
	},
	
	moveScreenCycle: function() {
		var mode = this.getCycleMode();
		var result = MoveResult.CONTINUE;
		
		if (mode === AnimeViewMode.TOP) {
			result = this._moveTop();
		}
		else if (mode === AnimeViewMode.MAIN) {
			result = this._moveMain();
		}
		
		return result;
	},
	
	drawScreenCycle: function() {
		var mode = this.getCycleMode();
		
		if (mode === AnimeViewMode.TOP) {
			this._drawTop();
		}
		else if (mode === AnimeViewMode.MAIN) {
			this._drawMain();
		}
	},
	
	drawScreenTopText: function(textui) {
		TextRenderer.drawScreenTopTextCenter(this.getScreenTitleName(), textui);
	},
	
	getScreenInteropData: function() {
		// 既存の画面構成の内容を借りる
		return root.queryScreen('SoundRoom');
	},
	
	getScreenTitleName: function() {
		return 'アニメ照会';
	},
	
	getExtraDisplayName: function() {
		return this.getScreenTitleName();
	},
	
	getExtraDescription: function() {
		return 'ゲーム中に表示したアニメが記録されています';
	},
	
	_prepareScreenMemberData: function(param) {
		this._motionIndex = 0;
		this._motionId = 0;
		this._isMotionSelect = false;
		this._animeData = null;
		this._scrollbarTop = createScrollbarObject(AnimeViewScrollbar, this);
		this._scrollbarMotion = createScrollbarObject(AnimeMotionScrollbar, this);
		this._scrollbarFrame = createScrollbarObject(AnimeFrameScrollbar, this);
		this._animeSimple = createObject(NonBattleAnimeSimple);
	},
	
	_completeScreenMemberData: function(param) {
		this._scrollbarTop.setDictionaryFormation();
		this._scrollbarTop.setDataList(root.getBaseData().getMotionAnimationList(true));
		this._scrollbarTop.setActive(true);
		
		this._scrollbarMotion.setScrollFormation(1, 9);
		this._scrollbarFrame.setScrollFormation(1, 9);
		
		this.changeCycleMode(AnimeViewMode.TOP);
	},
	
	_moveTop: function() {
		var input = this._scrollbarTop.moveInput();
		var animeData = this._scrollbarTop.getObject();
		
		if (this._scrollbarTop.isNameDisplayable(animeData, 0) && input === ScrollbarInput.SELECT) {
			this._animeData = this._scrollbarTop.getObject();
			this._animeSimple.setAnimeData(this._animeData);
			
			this._isMotionSelect = true;
			this._setMotionScrollbar();
			this._scrollbarMotion.enableSelectCursor(true);
			this.changeCycleMode(AnimeViewMode.MAIN);
		}
		else if (input === ScrollbarInput.CANCEL) {
			return MoveResult.END;
		}
		
		return MoveResult.CONTINUE;
	},
	
	_moveMain: function() {
		var input;
		
		if (this._isMotionSelect) {
			input = this._scrollbarMotion.moveInput();
			if (input === ScrollbarInput.SELECT) {
				this._isMotionSelect = false;
				
				this._motionIndex = this._scrollbarMotion.getIndex();
				this._scrollbarMotion.setIndex(-1);
				this._scrollbarMotion.setForceSelect(this._motionIndex);
				
				this._motionId = this._animeData.getMotionIdFromIndex(this._motionIndex);
				this._animeSimple.setMotionId(this._motionId);
				
				this._scrollbarFrame.setIndex(0);
				this._setFrameScrollbar();
				this._scrollbarFrame.enableSelectCursor(true);
			}
			else if (input === ScrollbarInput.CANCEL) {
				this._scrollbarTop.enableSelectCursor(true);
				this.changeCycleMode(AnimeViewMode.TOP);
			}
		}
		else {
			input = this._scrollbarFrame.moveInput();
			if (input === ScrollbarInput.CANCEL) {
				this._isMotionSelect = true;
				this._scrollbarMotion.setForceSelect(-1);
				this._scrollbarMotion.setIndex(this._motionIndex);
				this._scrollbarMotion.enableSelectCursor(true);
			}
		}
		
		return MoveResult.CONTINUE;
	},
	
	_drawTop: function() {
		var x = LayoutControl.getCenterX(-1, this._scrollbarTop.getScrollbarWidth());
		var y = LayoutControl.getCenterY(-1, this._scrollbarTop.getScrollbarHeight());
		
		this._scrollbarTop.drawScrollbar(x, y);
	},
	
	_drawMain: function() {
		var width = this._scrollbarMotion.getScrollbarWidth() + this._scrollbarFrame.getScrollbarWidth() + 192;
		var x = Math.floor(LayoutControl.getCenterX(-1, width));
		var y = LayoutControl.getCenterY(-1, this._scrollbarMotion.getScrollbarHeight());
		
		this._scrollbarMotion.drawScrollbar(x, y);
		
		if (!this._isMotionSelect) {
			this._scrollbarFrame.drawScrollbar(x + DefineControl.getTextPartsWidth() + 40, y);
			this._drawMotion(x, y);
		}
	},
	
	_drawMotion: function(x, y) {
		var animeCoordinates = StructureBuilder.buildAnimeCoordinates();
		var frameIndex = this._scrollbarFrame.getIndex();
		var spriteImdex = this._animeData.getSpriteIndexFromType(this._motionId, frameIndex, SpriteType.KEY);
		
		animeCoordinates.xBase = x + 400;
		animeCoordinates.yBase = y + 100;
		
		this._animeSimple.drawMotion(frameIndex, spriteImdex, null, animeCoordinates);
	},
	
	_setMotionScrollbar: function() {
		var i, id, name;
		var templateType = this._animeData.getAttackTemplateType();
		var length = this._animeData.getMotionCount();
		
		this._scrollbarMotion.resetScrollData();
		
		for (i = 0; i < length; i++) {
			id = this._animeData.getMotionIdFromIndex(i);
			name = root.getAnimePreference().getMotionName(templateType, id);
			this._scrollbarMotion.objectSet(name);
		}
		
		this._scrollbarMotion.objectSetEnd();
	},
	
	_setFrameScrollbar: function() {
		var i;
		var length = this._animeData.getFrameCount(this._motionId);
		
		this._scrollbarFrame.resetScrollData();
		
		for (i = 0; i < length; i++) {
			this._scrollbarFrame.objectSet({});
		}
		
		this._scrollbarFrame.objectSetEnd();
	}
}
);

var alias2 = AnimeMotion.setMotionParam;
AnimeMotion.setMotionParam = function(motionParam) {
	var i, count, arr, id;
	
	alias2.call(this, motionParam);
	
	// root.getMetaSession().globalに対する保存はセーブファイルになる。
	// root.getExternalData().envに対する保存はenvironment.evsになる。
	if (typeof root.getExternalData().env.animeIdArray === 'undefined') {
		root.getExternalData().env.animeIdArray = [];	
	}
	
	arr = root.getExternalData().env.animeIdArray;
	id = this._animeData.getId();
	
	count = arr.length;
	for (i = 0; i < count; i++) {
		if (arr[i] === id) {
			return;
		}
	}
	
	arr.push(id);
};

var AnimeViewScrollbar = defineObject(DictionaryScrollbar,
{
	isNameDisplayable: function(object, index) {
		var i, id, count;
		var arr = root.getExternalData().env.animeIdArray;
		
		if (root.getStoryPreference().isTestPlayPublic()) {
			return true;
		}
		
		if (typeof arr !== 'object') {
			return false;
		}
		
		count = arr.length;
		id = object.getId();
		
		for (i = 0; i < count; i++) {
			if (arr[i] === id) {
				return true;
			}
		}
		
		return false;
	}
}
);

var AnimeMotionScrollbar = defineObject(BaseScrollbar,
{
	drawScrollContent: function(x, y, object, isSelect, index) {
		var textui = this.getDescriptionTextUI();
		var color = textui.getColor();
		var font = textui.getFont();
		var text = object;
		
		TextRenderer.drawKeywordText(x, y, text, -1, color, font);
	},
	
	getDescriptionTextUI: function() {
		return root.queryTextUI('extraexplanation_title');
	},
	
	getObjectWidth: function() {
		return DefineControl.getTextPartsWidth();
	},
	
	getObjectHeight: function() {
		return DefineControl.getTextPartsHeight();
	}
}
);

var AnimeFrameScrollbar = defineObject(BaseScrollbar,
{
	drawScrollContent: function(x, y, object, isSelect, index) {
		var textui = this.getDescriptionTextUI();
		var color = textui.getColor();
		var font = textui.getFont();
		var n = index + 1;
		var text = 'frame ' + n;
		
		TextRenderer.drawKeywordText(x, y, text, -1, color, font);
	},
	
	getDescriptionTextUI: function() {
		return root.queryTextUI('extraexplanation_title');
	},
	
	getObjectWidth: function() {
		return DefineControl.getTextPartsWidth();
	},
	
	getObjectHeight: function() {
		return DefineControl.getTextPartsHeight();
	}
}
);

})();
